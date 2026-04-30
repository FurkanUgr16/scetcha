import { queryOptions } from '@tanstack/react-query'
import { getProject, getProjectById } from './data/project'

export const projectsQueryOptions = queryOptions({
  queryKey: ['projects'],
  queryFn: () => getProject(),
})

export const projectByIdQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ['projects', id],
    queryFn: () => getProjectById({ data: { id } }),
  })
