import { createFileRoute } from '@tanstack/react-router'
import { ProjectShell } from '#/features/dashboard/components/project-shell'
import {
  ProjectError,
  ProjectNotFound,
} from '#/features/dashboard/components/project-error'
import { projectByIdOptions } from '#/features/dashboard/project/hooks/use-projects'
import { getWorkflowRunTokenServerFn } from '#/features/dashboard/project/functions'
import { ProjectLoading } from '#/features/dashboard/components/project-loading'
import { ReactFlowProvider } from '@xyflow/react'
import { ProjectRunProvider } from '#/features/dashboard/project/run-project-provider'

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
 *
 * `errorComponent`/`notFoundComponent` stay in the shell rather than falling
 * through to `GlobalError` / the root `NotFound` on purpose: the failure is
 * about *one board*, so it gets an explanation that names the id, an action that
 * fits ("Back to projects" for an id that will never resolve), and it renders
 * inside the dashboard sidebar instead of replacing the document
 * (`err-not-found`, `load-error-handling`).
 *
 * The loader also mints the hour-long read token the run subscription runs on and
 * hands it over as loader data. Through a server function rather than inline, because
 * a loader runs in the browser too (client-side navigation, hover preload) and the
 * secret key that signs a token must not exist there; and here rather than from a
 * component effect, because the editor would otherwise paint a board that cannot see
 * its own runs until a round trip after mount.
 */
export const Route = createFileRoute(
  '/_dashboard/dashboard/project/$projectId/',
)({
  loader: async ({ params, context: { queryClient } }) => {
    await queryClient.query(projectByIdOptions(params.projectId))

    return getWorkflowRunTokenServerFn({
      data: { projectId: params.projectId },
    })
  },
  component: RouteComponent,
  pendingComponent: ProjectLoading,
  errorComponent: ProjectError,
  notFoundComponent: ProjectNotFound,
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

function RouteComponent() {
  const { projectId } = Route.useParams()
  const { accessToken } = Route.useLoaderData()

  return (
    <ProjectRunProvider projectId={projectId} accessToken={accessToken}>
      <ReactFlowProvider>
        <ProjectShell projectId={projectId} />
      </ReactFlowProvider>
    </ProjectRunProvider>
  )
}
