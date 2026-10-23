import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { usePostHog } from '@posthog/react'

import { toast } from '#/components/ui/toast'
import { DEFAULT_STALE_TIME } from '#/integrations/tanstack-query/root-provider'

import {
  createProjectServerFn,
  deleteProjectServerFn,
  getProjectByIdServerFn,
  getProjectsServerFn,
  listProjectPerPageServerFn,
  updateProjectNameServerFn,
  updateProjectServerFn,
} from '../functions'
import { PAGINATION, type PaginationParams } from '../params'

export const projectsOptions = queryOptions({
  queryKey: ['projects'],
  queryFn: () => getProjectsServerFn(),
})

const queryKeys = {
  all: ['projects'] as const,
  id: (id: string) => [...queryKeys.all, id] as const,
  perPage: (params: PaginationParams) =>
    [...queryKeys.all, 'perPage', params] as const,
}

export function useGetProjects() {
  return useSuspenseQuery(projectsOptions)
}

/**
 * One page of projects, keyed by everything that changes the result set.
 *
 * The loader and the hook below both pass *these* options to the same cache
 * entry, so they share one `staleTime`: the loader seeds the cache, the observer
 * then finds the entry fresh and does not refetch on mount. That shared
 * freshness is also what keeps `isFetching` — and any markup built from it —
 * identical on the server render and the hydration render
 * (`DEFAULT_STALE_TIME` explains the mechanism).
 *
 * Create / rename / delete all invalidate `queryKeys.all`, which covers this key
 * too, so the window where a page can look stale is closed by mutation, not by a
 * timer.
 */
export const projectPerPageOptions = (params: PaginationParams) => {
  return queryOptions({
    queryKey: queryKeys.perPage(params),
    queryFn: () => listProjectPerPageServerFn({ data: params }),
    staleTime: DEFAULT_STALE_TIME,
  })
}

/**
 * One project by id — the editor route's entry in the same cache.
 *
 * The `/dashboard/project/$projectId` loader awaits *these* options, so the row
 * is in the cache before the shell mounts: the canvas reads it through the same
 * factory instead of starting a second request (`load-ensure-query-data`,
 * `qk-factory-pattern`). One `staleTime` on both sides of that handover, for the
 * reason `projectPerPageOptions` spells out — the loader's entry is still fresh
 * at hydration, so neither render reports `isFetching`.
 *
 * A wrong or foreign id is not a nullable read. `getProjectById` filters by the
 * session owner and throws `Project not found`, and the loader lets that escape
 * to the route's error boundary rather than swallowing it
 * (`load-error-handling`); rename/delete invalidate `queryKeys.all`, which
 * covers this key too.
 */
export const projectByIdOptions = (projectId: string) => {
  return queryOptions({
    queryKey: queryKeys.id(projectId),
    queryFn: () => getProjectByIdServerFn({ data: { projectId } }),
    staleTime: DEFAULT_STALE_TIME,
  })
}

export const useGetProjectById = (projectId: string) => {
  return useSuspenseQuery(projectByIdOptions(projectId))
}

/**
 * The page for `params`.
 *
 * `useSuspenseQuery` always suspends while the key it observes has no data, so a
 * page / page-size / search change unmounts the grid and the pagination bar and
 * hands over to the surrounding `<Suspense>` fallback — `placeholderData:
 * keepPreviousData` (the "previous page stays on screen while the next one
 * loads" pattern, `perf-placeholder-data`) is not available here because
 * `useSuspenseQuery` forces it to `undefined`. Getting that behaviour means
 * switching this to `useQuery` and guarding `data === undefined` at the call
 * site; until then `data` is always defined when this returns.
 */
export function useGetProjectsPerPage(params: PaginationParams) {
  return useSuspenseQuery(projectPerPageOptions(params))
}

export function useCreateProject() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const posthog = usePostHog()

  return useMutation({
    mutationFn: () => createProjectServerFn(),
    onSuccess: (created) => {
      posthog.capture('project_created')
      queryClient.invalidateQueries({ queryKey: queryKeys.all })

      void navigate({
        to: '/dashboard/project/$projectId',
        params: { projectId: created.id },
      })
    },
    onError: () => {
      toast.add({
        title: 'Could not create project',
        description: 'Check your connection and try again.',
        type: 'error',
      })
    },
  })
}

export function useUpdateProjectName() {
  const queryClient = useQueryClient()
  const posthog = usePostHog()
  return useMutation({
    mutationFn: ({ data }: { data: { name: string; projectId: string } }) =>
      updateProjectNameServerFn({ data }),
    onSuccess: async () => {
      posthog.capture('project_renamed')
      await queryClient.invalidateQueries({
        queryKey: queryKeys.all,
      })
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        title: 'Failed to update project name',
        description: error.message,
      })
    },
  })
}

/**
 * The variables `updateProjectServerFn` takes — `{ data: { projectId, workflow } }`.
 *
 * Read off the server function instead of spelling the canvas out again here: the
 * validator in `../functions` is the one definition of what a save accepts, and a
 * hook-local copy of that shape is one renamed field away from silently accepting
 * a graph the server then rejects.
 */
type UpdateProjectVariables = Parameters<typeof updateProjectServerFn>[0]

/**
 * The save mutation as the editor holds it.
 *
 * The canvas takes one of these as a prop instead of calling `useUpdateProject()`
 * itself, because Query 5 scopes `isPending`/`isSuccess`/`isError` to a single
 * `useMutation()` instance — see `#/features/dashboard/components/project-shell`.
 */
export type UpdateProjectMutation = ReturnType<typeof useUpdateProject>

/**
 * Save the board the editor is showing.
 *
 * No optimistic cache write, because the board *is* the optimistic state: the
 * canvas owns its nodes in React Flow state and already shows the edit, while the
 * cached row keeps holding the last saved graph. Nothing has to be rolled back on
 * failure for the same reason — the cache never left the server's side of the
 * truth — but the failure has to be *shown*, since a save that silently did not
 * happen is the one way this feature loses work.
 *
 * `onSuccess` invalidates the `['projects']` prefix, which is the rail, the grid
 * page and this project's own entry (`queryKeys.id`): the saved graph and the new
 * `updatedAt` land wherever the row is shown. The editor refetches its own entry
 * and gets back exactly what it sent — the canvas is untouched, `useNodesState`
 * reads its initial value once — and that round-trip is the cost of keeping every
 * other view honest.
 */
export function useUpdateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ data: { projectId, workflow } }: UpdateProjectVariables) =>
      updateProjectServerFn({ data: { projectId, workflow } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.all,
      })
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        title: 'Failed to save project',
        description: error.message,
      })
    },
  })
}

export function useDeleteProject() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const posthog = usePostHog()

  return useMutation({
    mutationFn: ({ projectId }: { projectId: string }) =>
      deleteProjectServerFn({ data: { projectId } }),
    onSuccess: async () => {
      posthog.capture('project_deleted')
      toast.add({
        type: 'success',
        title: 'Project deleted successfully',
      })
      void navigate({
        to: '/dashboard',
        search: {
          page: PAGINATION.DEFAULT_PAGE,
          pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
          search: '',
        },
      })
      await queryClient.invalidateQueries({
        queryKey: ['projects'],
      })
    },
    onError: (error: Error) => {
      toast.add({
        title: 'Failed to delete Project',
        description: error.message,
        type: 'error',
      })
    },
  })
}
