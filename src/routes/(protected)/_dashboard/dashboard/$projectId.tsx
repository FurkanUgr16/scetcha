import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { getProjectById } from '#/features/dashboard/data/project'
import { useSuspenseQuery } from '@tanstack/react-query'
import { projectByIdQueryOptions } from '#/features/dashboard/queries'

export const Route = createFileRoute(
  '/(protected)/_dashboard/dashboard/$projectId',
)({
  component: RouteComponent,
  notFoundComponent: () => <div>Project not found</div>,
  loader: async ({ params, context }) => {
    const projectId = await context.queryClient.ensureQueryData(
      projectByIdQueryOptions(params.projectId),
    )
    if (!projectId) {
      notFound()
      throw redirect({ to: '/dashboard' })
    }
    return { projectId }
  },
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  const { data: project } = useSuspenseQuery(projectByIdQueryOptions(projectId))

  return <div>Hello /dashboard/{project.id}!</div>
}
