import { createFileRoute } from '@tanstack/react-router'
import { useQueryStates } from 'nuqs'

import {
  ProjectsView,
  ProjectCardSkeleton,
} from '#/features/dashboard/components/projects-view'
import {
  projectPerPageOptions,
  useGetProjectsPerPage,
} from '#/features/dashboard/project/hooks/use-projects'
import {
  paginationParams,
  paginationSchema,
} from '#/features/dashboard/project/params'
import { useSearch } from '#/features/dashboard/project/hooks/use-search'
import { ProjectSearch } from '#/features/dashboard/components/search'
import { ProjectPagination } from '#/features/dashboard/components/pagination'
import { Suspense } from 'react'

export const Route = createFileRoute('/_dashboard/dashboard/')({
  validateSearch: (search) => paginationSchema.parse(search),
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ deps, context: { queryClient } }) => {
    await queryClient.query(projectPerPageOptions(deps.search))
  },
  component: RouteComponent,
})

function RouteComponent() {
  const [params, setParams] = useQueryStates(paginationParams)

  const { search, onSearchChange } = useSearch({ params, setParams })

  const {
    data: { page, projects, totalPages },
    isLoading,
    isFetching,
  } = useGetProjectsPerPage(params)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between space-x-2 px-2">
        <h1 className="text-2xl font-semibold m-4">Your Projects</h1>
        <ProjectSearch
          value={search}
          onChange={onSearchChange}
          placeholder="Search projects..."
        />
      </div>
      <Suspense fallback={isLoading && <ProjectCardSkeleton />}>
        <div className="flex min-h-0 w-full flex-1 flex-col justify-between gap-2">
          <ProjectsView projects={projects} />
          <ProjectPagination
            page={page}
            totalPages={totalPages}
            onPageChange={(page) => setParams({ ...params, page })}
            disabled={isFetching}
          />
        </div>
      </Suspense>
    </div>
  )
}
