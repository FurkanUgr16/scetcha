import { createFileRoute } from '@tanstack/react-router'

import {
  projectQueryOptionsById,
  useProjectById,
} from '#/features/dashboard/hooks/use-projects'
import { Suspense } from 'react'

export const Route = createFileRoute(
  '/(protected)/_dashboard/dashboard/$projectId',
)({
  component: RouteComponent,
  notFoundComponent: () => <div>Project not found</div>,
  loader: async ({ params, context }) => {
    const projectId = await context.queryClient.prefetchQuery(
      projectQueryOptionsById(params.projectId),
    )
    return { projectId }
  },
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  const { data: project } = useProjectById(projectId)

  return (
    <Suspense fallback={<p>Loading...</p>}>
      <div>Hello /dashboard/{project.name}!</div>
    </Suspense>
  )
}
