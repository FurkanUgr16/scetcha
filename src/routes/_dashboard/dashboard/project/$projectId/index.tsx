import { createFileRoute } from '@tanstack/react-router'

import { Spinner } from '#/components/ui/spinner'
import { ProjectShell } from '#/features/dashboard/components/project-shell'
import { projectByIdOptions } from '#/features/dashboard/project/hooks/use-projects'

/**
 * Project editor. The route stays a mount point — the canvas/right-sidebar
 * split (and every sizing rule that goes with it) lives in
 * `#/features/dashboard/components/project-shell`, same split as `/dashboard` →
 * `ProjectsView`.
 *
 * The loader awaits the project itself. Nothing renders the row yet, and that is
 * deliberate: the await is what makes this route *resolve* rather than render
 * blind. A `projectId` from the URL that is wrong, deleted, or somebody else's
 * throws in the loader and lands on the error boundary, instead of mounting an
 * empty canvas over a project that does not exist. The fetched row is left in
 * the cache under `projectByIdOptions`' key, which is where the canvas picks it
 * up when it stops being a placeholder — no second request, no loader return
 * value to keep in sync (`load-ensure-query-data`, `pf-query-method`).
 */
export const Route = createFileRoute(
  '/_dashboard/dashboard/project/$projectId/',
)({
  loader: async ({ params, context: { queryClient } }) => {
    await queryClient.query(projectByIdOptions(params.projectId))
  },
  component: RouteComponent,
  pendingComponent: RoutePending,
})

/**
 * What the parent `<Outlet />` shows while this route's loader is still in
 * flight — the editor's loading page (`pendingComponent`, resolved by
 * `Match.js` as `route.options.pendingComponent ?? router.options
 * .defaultPendingComponent`).
 *
 * Two timings decide whether anyone ever sees it, both left at the router's
 * defaults (`router-core/router.js`):
 *
 * - `defaultPendingMs: 1000` — a loader that answers inside a second never
 *   paints a fallback, which is the point: the flash costs more than the
 *   feedback.
 * - `defaultPreload: 'intent'` on the router runs this loader on hover, so a
 *   click from the project grid arrives with the data already cached and the
 *   boundary never opens.
 *
 * The visible cases are therefore a cold/direct visit that waits on the database
 * and a slow connection — exactly when a spinner is worth drawing.
 */
function RoutePending() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="text-muted-foreground flex items-center gap-2">
        <Spinner className="size-5" />
        <span className="text-sm">Loading workflow</span>
      </div>
    </div>
  )
}

function RouteComponent() {
  const { projectId } = Route.useParams()
  return (
    <>
      <ProjectShell projectId={projectId} />
    </>
  )
}
