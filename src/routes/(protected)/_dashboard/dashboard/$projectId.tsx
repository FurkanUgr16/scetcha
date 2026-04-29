import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/(protected)/_dashboard/dashboard/$projectId',
)({
  component: RouteComponent,
  loader: async ({ params }) => ({ projectId: params.projectId }),
})

function RouteComponent() {
  const { projectId } = Route.useLoaderData()
  return <div>Hello /dashboard/{projectId}!</div>
}
