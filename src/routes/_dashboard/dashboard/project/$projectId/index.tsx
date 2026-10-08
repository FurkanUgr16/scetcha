import { createFileRoute } from '@tanstack/react-router'

import { ProjectShell } from '#/features/dashboard/components/project-shell'

/**
 * Project editor. The route stays a mount point — the canvas/right-sidebar
 * split (and every sizing rule that goes with it) lives in
 * `#/features/dashboard/components/projects`, same split as `/dashboard` →
 * `ProjectsView`.
 *
 * No loader yet: `projectId` is still unread because nothing here fetches the
 * project; it comes back into the route together with the data it will key.
 */
export const Route = createFileRoute(
  '/_dashboard/dashboard/project/$projectId/',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  return (
    <>
      <ProjectShell projectId={projectId} />
    </>
  )
}
