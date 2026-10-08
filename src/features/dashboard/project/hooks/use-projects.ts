import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'

import { toast } from '#/components/ui/toast'

import {
  createProjectServerFn,
  deleteProjectServerFn,
  getProjectsServerFn,
  listProjectPerPageServerFn,
  updateProjectNameServerFn,
} from '../functions'
import { PAGINATION, type PaginationParams } from '../params'

export const projectsOptions = queryOptions({
  queryKey: ['projects'],
  queryFn: () => getProjectsServerFn(),
})

const PER_PAGE_STALE_TIME = 30_000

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
 * `staleTime` is what makes the loader and the hook agree on one request: the
 * route loader seeds the cache, and the observer below then sees the entry as
 * fresh instead of refetching it on mount. Create / rename / delete all
 * invalidate `queryKeys.all`, which covers this key too, so the window where a
 * page can look stale is closed by mutation, not by a timer.
 */
export const projectPerPageOptions = (params: PaginationParams) => {
  return queryOptions({
    queryKey: queryKeys.perPage(params),
    queryFn: () => listProjectPerPageServerFn({ data: params }),
  })
}

/**
 * The page for `params`, keeping the previous page on screen while the next one
 * loads.
 *
 * Deliberately `useQuery` and not `useSuspenseQuery`: `useSuspenseQuery` forces
 * `placeholderData: undefined` (see its options type), so on every page or
 * search change it would suspend, unmount the grid and the pagination bar, and
 * hand control to the `<Suspense>` fallback — the flash this used to produce.
 * `keepPreviousData` leaves the previous result rendered (`isPlaceholderData`
 * while the new key is in flight), which is the pagination pattern in
 * `perf-placeholder-data`.
 *
 * `data` is therefore `undefined` until the first result lands; the loader
 * normally seeds it before this renders, so callers only need it as a skeleton
 * guard.
 */
export function useGetProjectsPerPage(params: PaginationParams) {
  return useSuspenseQuery(projectPerPageOptions(params))
}

export function useCreateProject() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: () => createProjectServerFn(),
    onSuccess: (created) => {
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
  return useMutation({
    mutationFn: ({ data }: { data: { name: string; projectId: string } }) =>
      updateProjectNameServerFn({ data }),
    onSuccess: async () => {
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

export function useDeleteProject() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: ({ projectId }: { projectId: string }) =>
      deleteProjectServerFn({ data: { projectId } }),
    onSuccess: async () => {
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
