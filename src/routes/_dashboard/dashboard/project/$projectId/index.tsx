import { createFileRoute } from '@tanstack/react-router'
import { projectQueryOptionsById } from '#/features/dashboard/hooks/use-projects'
import { useSuspenseProjectById } from '#/features/dashboard/hooks/use-projects'
export const Route = createFileRoute(
  '/_dashboard/dashboard/project/$projectId/',
)({
  component: RouteComponent,
  notFoundComponent: () => <div>Project not found</div>,
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      projectQueryOptionsById(params.projectId),
    )
  },
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  const { data: projectData } = useSuspenseProjectById(projectId)

  return <div>Hello /dashboard/project/{projectData.id}!</div>
}
