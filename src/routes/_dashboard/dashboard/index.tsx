import { createFileRoute } from '@tanstack/react-router'
import { Suspense } from 'react'
import {
  EmptyProject,
  DashboardPage,
  ProjectSkeleton,
} from '#/features/dashboard/components/dashboard'
import { projectsQueryOptions } from '#/features/dashboard/hooks/use-projects'
import { useSuspenseProjects } from '#/features/dashboard/hooks/use-projects'

export const Route = createFileRoute('/_dashboard/dashboard/')({
  component: RouteComponent,
  loader: async ({ context }) => {
    const { queryClient } = context
    await queryClient.ensureQueryData(projectsQueryOptions)
  },
})

function RouteComponent() {
  const { data: projects } = useSuspenseProjects()
  if (projects.length === 0) return <EmptyProject />

  return (
    <div>
      <h1 className="text-2xl font-semibold m-4">Your Projects</h1>
      <Suspense fallback={<ProjectSkeleton />}>
        <DashboardPage projects={projects} />
      </Suspense>
    </div>
  )
}
