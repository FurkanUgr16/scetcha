import { createFileRoute } from '@tanstack/react-router'
import {
  EmptyProject,
  Dashboard,
  ProjectSkeleton,
} from '#/features/dashboard/components/dashboard'
import {
  projectsQueryOptions,
  useSuspenseProjects,
} from '#/features/dashboard/hooks/use-projects'
import { Suspense } from 'react'
export const Route = createFileRoute('/_dashboard/dashboard/')({
  component: RouteComponent,
  loader: async ({ context }) => {
    const { queryClient } = context
    const projects = await queryClient.ensureQueryData(projectsQueryOptions)
    return projects
  },
})

function RouteComponent() {
  const projects = Route.useLoaderData()
  const { data: projectsData } = useSuspenseProjects()
  return <Suspense></Suspense>
}
