import { createFileRoute } from '@tanstack/react-router'

import {
  projectQueryOptionsById,
  useSuspenseProjectById,
} from '#/features/dashboard/hooks/use-projects'
import { Suspense } from 'react'

export const Route = createFileRoute(
  '/(protected)/_dashboard/dashboard/$projectId',
)({
  component: RouteComponent,
  notFoundComponent: () => <div>Project not found</div>,
  loader: async ({ context, params }) => {
    await context.queryClient.prefetchQuery(
      projectQueryOptionsById(params.projectId),
    )
    return { project: params.projectId }
  },
})

function RouteComponent() {
  const { project } = Route.useLoaderData()
  const { data: projectData } = useSuspenseProjectById(project)

  return (
    <Suspense fallback={<p>Loading...</p>}>
      <div>Hello /dashboard/{projectData.name}!</div>
    </Suspense>
  )
}
