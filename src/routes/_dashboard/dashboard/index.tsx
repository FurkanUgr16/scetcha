import { createFileRoute } from '@tanstack/react-router'
import { Suspense } from 'react'
import {
  EmptyProject,
  DashboardPage,
  ProjectSkeleton,
} from '#/features/dashboard/components/dashboard'
import {
  projectsQueryOptions,
  useSuspenseProjects,
} from '#/features/dashboard/hooks/use-projects'

export const Route = createFileRoute('/_dashboard/dashboard/')({
  component: RouteComponent,
  loader: async ({ context }) => {
    const { queryClient } = context
    queryClient.ensureQueryData(projectsQueryOptions)
  },
})

function RouteComponent() {
  const { data: projects } = useSuspenseProjects()

  if (projects.length === 0) return <EmptyProject />

  return (
    <Suspense fallback={<ProjectSkeleton />}>
      <DashboardPage projects={projects} />
    </Suspense>
  )
}
