import { createFileRoute } from '@tanstack/react-router'
import { projectQueryOptionsById } from '#/features/dashboard/hooks/use-projects'
import { Suspense } from 'react'
import { Editor } from '#/features/editor/components/editor'
import { Spinner } from '#/components/ui/spinner'
import { ReactFlowProvider } from '@xyflow/react'

export const Route = createFileRoute(
  '/_dashboard/dashboard/project/$projectId/',
)({
  component: RouteComponent,
  notFoundComponent: () => <div>Project not found</div>,
  loader: async ({ context, params }) => {
    const project = await context.queryClient.ensureQueryData(
      projectQueryOptionsById(params.projectId),
    )
    return project
  },
})

const LoadingState = () => {
  return (
    <div className="flex items-center justify-center h-screen">
      <Spinner className="animate-spin w-8 h-8" />
    </div>
  )
}

function RouteComponent() {
  const { project } = Route.useLoaderData()

  return (
    <ReactFlowProvider>
      <Suspense fallback={<LoadingState />}>
        <Editor projectId={project.id} />
      </Suspense>
    </ReactFlowProvider>
  )
}
