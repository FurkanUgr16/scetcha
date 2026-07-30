import {
  getProject,
  createProject,
  deleteProject,
  getProjectById,
  updateProjectName,
} from '../data/project'
import { toast } from 'sonner'
import { useRouter } from '@tanstack/react-router'
import {
  queryOptions,
  useMutation,
  useSuspenseQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { updateProject } from '../data/project'
import type { NodeType } from '#/generated/prisma/enums'
import { executeProject } from '../data/project'
import { useQueryStates } from 'nuqs'
import { paginationParams, type PaginationParams } from '../lib/params'
import { PAGINATION } from '#/lib/pagination'

export const useProjectsParams = () => {
  return useQueryStates(paginationParams)
}

export const projectsQueryOptions = (
  params: PaginationParams = {
    page: PAGINATION.DEFAULT_PAGE,
    pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
    search: '',
  },
) => {
  return queryOptions({
    queryKey: ['projects', params],
    queryFn: () => getProject({ data: params }),
  })
}

export const projectQueryOptionsById = (id: string) =>
  queryOptions({
    queryKey: ['projects', id],
    queryFn: () => getProjectById({ data: { id } }),
    enabled: !!id,
  })

export const SIDEBAR_PARAMS: PaginationParams = {
  page: 1,
  pageSize: 100,
  search: '',
}

export const useSuspenseProjects = (params?: PaginationParams) => {
  return useSuspenseQuery(projectsQueryOptions(params))
}

export const useSuspenseProjectById = (id: string) => {
  return useSuspenseQuery(projectQueryOptionsById(id))
}

export const useCreateProject = () => {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => createProject(),
    onSuccess: async ({ id }: { id: string }) => {
      toast.success('Project created successfully')
      await queryClient.invalidateQueries({ queryKey: ['projects'] })
      router.navigate({
        to: '/dashboard/project/$projectId',
        params: { projectId: id },
      })
    },
    onError: (error: Error) => {
      toast.error(`Failed to create project ${error.message}`)
    },
  })
}

export const useUpdateProjectName = () => {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      updateProjectName({ data: { id, name } }),
    onSuccess: async () => {
      toast.success('Project renamed successfully')
      await queryClient.invalidateQueries({ queryKey: ['projects'] })
      router.invalidate()
    },
    onError: (error: Error) => {
      toast.error(`Failed to update project name ${error.message}`)
    },
  })
}

export const useUpdateProject = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      id: string
      nodes: Array<{
        id: string
        type: NodeType
        position: { x: number; y: number }
        data: Record<string, any>
      }>
      edges: Array<{
        source: string
        target: string
        sourceHandle: string | null
        targetHandle: string | null
      }>
    }) => updateProject({ data }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['projects', id] })
    },
    onError: (error: Error, { id }) => {
      toast.error(`Failed to update project ${error.message}`)
      queryClient.invalidateQueries({ queryKey: ['projects', id] })
    },
  })
}

export const useDeleteProject = () => {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: ({ id }: { id: string }) => deleteProject({ data: { id } }),
    onSuccess: async () => {
      toast.success('Project deleted successfully')
      router.navigate({
        to: '/dashboard',
        search: {
          page: PAGINATION.DEFAULT_PAGE,
          pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
          search: '',
        },
      })
      await queryClient.invalidateQueries({
        queryKey: ['projects'],
      })
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete project ${error.message}`)
    },
  })
}

// execute project
export const useExecuteProject = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ projectId }: { projectId: string }) => {
      await executeProject({ data: { id: projectId } })
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] })
      toast.success('Project executed successfully')
    },
    onError: (error) => {
      toast.error(`Failed to execute project: ${error.message}`)
    },
  })
}

export const useExecuteNode = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      projectId,
      nodeId,
    }: {
      projectId: string
      nodeId: string
    }) => {
      await executeProject({ data: { id: projectId, nodeId } })
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] })
      toast.success('Node executed successfully')
    },
    onError: (error) => {
      toast.error(`Failed to execute node: ${error.message}`)
    },
  })
}
