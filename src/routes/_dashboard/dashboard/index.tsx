import { createFileRoute } from '@tanstack/react-router'

import { ProjectsView } from '#/features/dashboard/components/projects-view'
import { projectQueries, useProjects } from '#/features/dashboard/project/hooks'

/**
 * Warm the project list before the page renders.
 *
 * `queryClient.query()` is the imperative fetch: it respects the `staleTime` on
 * `projectQueries.list`, awaits, and throws, so a failed fetch lands on the
 * route error boundary instead of rendering an empty page, and `useProjects`
 * below is a guaranteed cache hit. Retries stay off (as they were on
 * `fetchQuery`) — there is no observer to retry through a re-render.
 *
 * Since v5.104 this replaces `fetchQuery` / `prefetchQuery` / `ensureQueryData`,
 * all `@deprecated` and gone in v6. `ensureQueryData`'s documented substitute is
 * `{ ...options, staleTime: 'static' }`, but that means "never goes stale": it
 * would ignore the 60 s `staleTime` here, so a project created elsewhere could
 * stay invisible. Plain `query()` is the `fetchQuery` substitute, which is what
 * a loader actually wants.
 *
 * `context.user` is the session `/_dashboard`'s `beforeLoad` already resolved;
 * returning `void` here keeps the loader out of the route's inferred types.
 */
export const Route = createFileRoute('/_dashboard/dashboard/')({
  loader: async ({ context: { queryClient, user } }) => {
    await queryClient.query(projectQueries.list(user.id))
  },
  component: RouteComponent,
})

/**
 * The route is data plus page chrome; the grid, its skeleton, and the empty
 * screen all live in `ProjectsView`.
 *
 * Same split as `app-sidebar.tsx` → `nav-projects.tsx`: the route reads the
 * query and hands it down, the feature component decides how to draw it. The
 * layout is a bare grid with no visible heading — the rail's "Projects" label is
 * the visible one — so the page keeps an `sr-only` `h1`, and it stays here
 * because the route owns page chrome.
 */
function RouteComponent() {
  const { user } = Route.useRouteContext()
  const { projects, isPending } = useProjects(user.id)

  return (
    <>
      <h1 className="sr-only">Projects</h1>
      <ProjectsView
        userId={user.id}
        projects={projects}
        isPending={isPending}
      />
    </>
  )
}
