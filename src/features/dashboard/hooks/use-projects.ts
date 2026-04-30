import {
  queryOptions,
  useMutation,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { useQueryClient } from '@tanstack/react-query'
import {
  getProject,
  createProject,
  deleteProject,
  getProjectById,
  updateProjectName,
} from '../data/project'
import { toast } from 'sonner'
import { useRouter } from '@tanstack/react-router'

const projectsQueryOptions = queryOptions({
  queryKey: ['projects'],
  queryFn: getProject,
  staleTime: 1000 * 60 * 10,
})

export const projectQueryOptionsById = (id: string) =>
  queryOptions({
    queryKey: ['projects', id],
    queryFn: () => getProjectById({ data: { id } }),
    staleTime: 1000 * 60 * 10,
  })

export const useSuspenseProjects = () => {
  return useSuspenseQuery(projectsQueryOptions)
}
export const useSuspenseProjectById = (id: string) => {
  return useSuspenseQuery(projectQueryOptionsById(id))
}

export const useCreateProject = () => {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => createProject(),
    onSuccess: ({ id }: { id: string }) => {
      toast.success('Project created successfully')
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      router.navigate({
        to: '/dashboard/$projectId',
        params: { projectId: id },
      })
    },
    onError: ({ error }: { error: Error }) => {
      toast.error(`Failed to create project ${error.message}`)
    },
  })
}

export const useUpdatedProjectName = () => {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      updateProjectName({ data: { id, name } }),
    onSuccess: () => {
      toast.success('Project renamed successfully')
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      router.invalidate()
    },
    onError: (error: Error) => {
      toast.error(`Failed to update project name ${error.message}`)
    },
  })
}

export const useDeletedProject = () => {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: ({ id }: { id: string }) => deleteProject({ data: { id } }),
    onSuccess: () => {
      toast.success('Project deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      router.navigate({ to: '/dashboard' })
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete project ${error.message}`)
    },
  })
}
