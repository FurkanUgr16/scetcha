import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useMatchRoute, useNavigate } from '@tanstack/react-router'

import { toast } from '#/components/ui/toast'

import {
  createProjectServerFn,
  deleteProjectServerFn,
  getProjectsServerFn,
  updateProjectNameServerFn,
} from './functions'

import type { Project } from '#/db/schema'
import type { QueryClient } from '@tanstack/react-query'
import type { ProjectIdInput, RenameProjectInput } from './validation'

/**
 * The cached shapes a project mutation can be asked to roll back
 * (`mut-rollback-context`).
 */
type ProjectSnapshot = {
  list: Array<Project> | undefined
  detail: Project | undefined
}

/**
 * Query keys for `project`, scoped by owner.
 *
 * `getProjectsServerFn` takes no argument — it reads the user id from the
 * session inside `authMiddleware` — but the list it returns still *depends* on
 * who is signed in, so the id belongs in the key (`qk-include-dependencies`).
 * Without it, signing out and straight back in as another account serves the
 * previous account's cached list: `nav-user.tsx` signs out with `navigate()`
 * rather than a full reload, and the `QueryClient` in
 * `#/integrations/tanstack-query/root-provider` only resets on a real page load.
 *
 * Hierarchical (`qk-hierarchical-organization`), so invalidation works at any
 * depth — which is what the create/rename/delete mutations below lean on:
 *
 * ```ts
 * // every project query for this user
 * queryClient.invalidateQueries({ queryKey: projectKeys.all(userId) })
 * // one project and anything nested under it
 * queryClient.invalidateQueries({ queryKey: projectKeys.detail(userId, projectId) })
 * ```
 */
export const projectKeys = {
  all: (userId: string) => ['projects', userId] as const,
  lists: (userId: string) => [...projectKeys.all(userId), 'list'] as const,
  list: (userId: string) => projectKeys.lists(userId),
  detail: (userId: string, projectId: string) =>
    [...projectKeys.all(userId), projectId] as const,
}

/**
 * Query options factory — the single definition of "the project list query".
 *
 * Exported separately from `useProjects` so a route loader can warm the same
 * cache entry with the same key and `staleTime`:
 *
 * ```ts
 * // in the /_dashboard/dashboard loader, `context.user` from `/_dashboard`
 * await queryClient.query(projectQueries.list(context.user.id))
 * ```
 */
export const projectQueries = {
  list: (userId: string) =>
    queryOptions({
      queryKey: projectKeys.list(userId),
      // The server fn is the only place the user id is resolved, so nothing to
      // pass here — the cookie the RPC carries is what scopes the query.
      queryFn: () => getProjectsServerFn(),
      // User-generated content: changes on user action, not on its own
      // (`cache-stale-time`). Also deliberately above 0 — the QueryClient has
      // no defaults configured, so a 0 default would refetch on every mount and
      // throw away any loader/SSR prefetch the moment the client hydrates
      // (`ssr-stale-time-server`). Invalidate explicitly after a mutation
      // instead of waiting this out.
      staleTime: 60 * 1000,
    }),
}

/**
 * Projects owned by `userId`, newest first.
 *
 * `userId` comes from the session the `/_dashboard` layout already resolved
 * (`Route.useRouteContext().user.id`) — never from user input, and it is not
 * sent to the server, it only partitions the cache.
 *
 * `projects` is always an array, so callers map over it without a `?? []`;
 * `data` stays `undefined` while loading, alongside the rest of the query state
 * (`isPending`, `isFetching`, `error`, …).
 */
export function useProjects(userId: string) {
  const query = useQuery(projectQueries.list(userId))

  const projects: Array<Project> = query.data ?? []

  return { ...query, projects }
}

/**
 * Create an empty project and open it.
 *
 * One hook behind every "new project" button (`app-sidebar.tsx`,
 * `/dashboard`), so the three things that must always happen together live in
 * one place:
 *
 * 1. **No request body.** `createProjectServerFn` takes no input at all —
 *    `createProject` in `./data` fills `name` with the schema default
 *    (`'New Project'`) and `data` with `null`, and the owner comes from the
 *    cookie via `authMiddleware`. Nothing here can be tampered with.
 * 2. **`projectKeys.all(userId)` invalidated on success** (`mut-invalidate-queries`):
 *    that is the whole `['projects', userId]` subtree, so the rail's list and
 *    any `detail` under it go stale together — targeted at the owner rather than
 *    the entire cache (`cache-invalidation`). The rail stays mounted across the
 *    navigation below, so its active list query refetches immediately and the new
 *    row shows up. A `setQueryData` insert would skip that refetch; worth it if
 *    the list ever gets expensive, but it would have to re-derive the
 *    `createdAt desc` order by hand.
 * 3. **`navigate` to the new project** — `useNavigate` rather than a `Link`,
 *    because the destination id only exists after the mutation resolves
 *    (`nav-use-navigate`). No `replace`: Back should return to the dashboard.
 *
 * `onError` toasts here for the same reason the rest is centralised — two call
 * sites, one message — and deliberately drops the server's text: a failed RPC
 * can surface anything, and "check your connection" is the only thing a user
 * can act on.
 *
 * `isPending` is per `useMutation` call, so each button blocks its own double
 * click; it is not a global "a create is in flight" flag.
 */
export function useCreateProject(userId: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: () => createProjectServerFn(),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all(userId) })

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

/**
 * Read the two cached shapes of one project, for rollback
 * (`mut-rollback-context`).
 *
 * `detail` comes back `undefined` when nothing has cached it, which is exactly
 * what tells the writers below to leave that key alone — `setQueryData` on a key
 * no observer holds would seed a cache entry the editor never asked for.
 */
function snapshotProject(
  queryClient: QueryClient,
  userId: string,
  projectId: string,
): ProjectSnapshot {
  return {
    list: queryClient.getQueryData<Array<Project>>(projectKeys.list(userId)),
    detail: queryClient.getQueryData<Project>(
      projectKeys.detail(userId, projectId),
    ),
  }
}

/** Put a snapshot back after a failed mutation (`mut-rollback-context`). */
function restoreProject(
  queryClient: QueryClient,
  userId: string,
  projectId: string,
  snapshot: ProjectSnapshot | undefined,
) {
  if (!snapshot) {
    return
  }

  if (snapshot.list) {
    queryClient.setQueryData(projectKeys.list(userId), snapshot.list)
  }

  if (snapshot.detail) {
    queryClient.setQueryData(
      projectKeys.detail(userId, projectId),
      snapshot.detail,
    )
  }
}

/**
 * Rename a project, and show the new name immediately.
 *
 * A rename is the textbook optimistic mutation (`mut-optimistic-updates`): the
 * outcome is entirely predictable (the typed string, trimmed), and waiting for
 * the round-trip before the rail row changes makes the input feel broken —
 * especially with a server-side `trim()` the user cannot see.
 *
 * - **Cancel, snapshot, patch**, in that order: `cancelQueries` first so an
 *   in-flight list refetch cannot land on top of the optimistic name; then
 *   `snapshotProject` for rollback; then `setQueryData` patches the row in the
 *   list (both surfaces read `projectKeys.list`) and the detail entry only if it
 *   exists.
 * - **`updatedAt` is deliberately left stale** in the patch. Faking it with a
 *   client `new Date()` would render a time the server never wrote, and the
 *   settle below refetches the real one a moment later.
 * - **`onSettled` invalidates `projectKeys.all(userId)`** (`cache-invalidation`:
 *   the owner's subtree, not the cache), so the server's row — trimmed name,
 *   real `updatedAt` — replaces the guess whether the mutation succeeded or
 *   failed. `onError` restores the snapshot first so the rollback paints before
 *   the refetch lands.
 *
 * Takes `userId` for the cache keys only, same as `useProjects`.
 */
export function useUpdateProjectName(userId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: RenameProjectInput) =>
      updateProjectNameServerFn({ data: input }),
    onMutate: async ({ projectId, name }) => {
      await queryClient.cancelQueries({ queryKey: projectKeys.all(userId) })

      const snapshot = snapshotProject(queryClient, userId, projectId)

      queryClient.setQueryData<Array<Project>>(
        projectKeys.list(userId),
        (old) =>
          old?.map((project) =>
            project.id === projectId ? { ...project, name } : project,
          ),
      )

      if (snapshot.detail) {
        queryClient.setQueryData<Project>(
          projectKeys.detail(userId, projectId),
          (old) => (old ? { ...old, name } : old),
        )
      }

      return { snapshot }
    },
    onError: (_error, input, context) => {
      restoreProject(queryClient, userId, input.projectId, context?.snapshot)

      toast.add({
        title: 'Could not rename project',
        description: 'Check your connection and try again.',
        type: 'error',
      })
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all(userId) })
    },
  })
}

/**
 * Delete a project, removing its row immediately.
 *
 * Same optimistic shape as `useUpdateProjectName` — cancel, snapshot, patch —
 * with two differences worth naming:
 *
 * - **the patch is a filter**, not a replacement: the row leaves the list rather
 *   than changing, so the rail and the grid both collapse to the server's order
 *   once the settle invalidation refetches.
 * - **`onSuccess` may navigate.** `projectId` is the one thing the rail knows
 *   that a *page* can also be about, so a delete while reading
 *   `/dashboard/project/$projectId` would leave the route pointing at a row that
 *   no longer exists. `useMatchRoute()` (the same inclusive match
 *   `nav-projects.tsx` highlights rows with) decides, and `replace: true` keeps
 *   the dead project out of history — Back should not return to it
 *   (`nav-use-navigate`). Deleting from `/dashboard` itself matches nothing, so
 *   the user stays put.
 *
 * `deleteProjectServerFn` is idempotent, so a double click costs one extra
 * no-op; the item is disabled while pending anyway (`mut-loading-states`).
 */
export function useDeleteProject(userId: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const matchRoute = useMatchRoute()

  return useMutation({
    mutationFn: (input: ProjectIdInput) =>
      deleteProjectServerFn({ data: input }),
    onMutate: async ({ projectId }) => {
      await queryClient.cancelQueries({ queryKey: projectKeys.all(userId) })

      const snapshot = snapshotProject(queryClient, userId, projectId)

      queryClient.setQueryData<Array<Project>>(
        projectKeys.list(userId),
        (old) => old?.filter((project) => project.id !== projectId),
      )

      if (snapshot.detail) {
        queryClient.removeQueries({
          queryKey: projectKeys.detail(userId, projectId),
        })
      }

      return { snapshot }
    },
    onError: (_error, { projectId }, context) => {
      restoreProject(queryClient, userId, projectId, context?.snapshot)

      toast.add({
        title: 'Could not delete project',
        description: 'Check your connection and try again.',
        type: 'error',
      })
    },
    onSuccess: (_project, { projectId }) => {
      if (
        matchRoute({
          to: '/dashboard/project/$projectId',
          params: { projectId },
        })
      ) {
        void navigate({ to: '/dashboard', replace: true })
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all(userId) })
    },
  })
}
