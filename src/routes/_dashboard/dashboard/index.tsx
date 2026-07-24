import { createFileRoute } from '@tanstack/react-router'
import { Suspense } from 'react'
import {
  EmptyProject,
  DashboardPage,
  ProjectSkeleton,
} from '#/features/dashboard/components/dashboard'
import { projectsQueryOptions } from '#/features/dashboard/hooks/use-projects'
import { useSuspenseProjects } from '#/features/dashboard/hooks/use-projects'
import { useProjectsParams } from '#/features/dashboard/hooks/use-projects'
import { searchSchema } from '#/features/dashboard/lib/params'
import { ProjectPagination } from '#/features/dashboard/components/projectPagination'
import { ProjectSearch } from '#/features/dashboard/components/projectSearch'
import { useSearch } from '#/features/dashboard/hooks/use-search'

export const Route = createFileRoute('/_dashboard/dashboard/')({
  component: RouteComponent,
  validateSearch: (search) => searchSchema.parse(search),
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ context, deps }) => {
    const { queryClient } = context
    const { search } = deps
    await queryClient.ensureQueryData(projectsQueryOptions(search))
  },
})

function RouteComponent() {
  const [params, setParams] = useProjectsParams()
  const { searchValue, onSearchChange } = useSearch({ params, setParams })
  const {
    data: { projects, page, totalPages },
    isFetching,
  } = useSuspenseProjects(params)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between space-x-2">
        <h1 className="text-2xl font-semibold m-4">Your Projects</h1>
        <ProjectSearch
          value={searchValue}
          onChange={onSearchChange}
          placeholder="Search projects..."
        />
      </div>
      <Suspense fallback={<ProjectSkeleton />}>
        {projects.length === 0 ? (
          <EmptyProject />
        ) : (
          <div className="h-full w-full flex flex-col justify-between gap-2">
            <DashboardPage projects={projects} />
            <ProjectPagination
              page={page}
              totalPages={totalPages}
              onPageChange={(page) => setParams({ ...params, page })}
              disabled={isFetching}
            />
          </div>
        )}
      </Suspense>
    </div>
  )
}
