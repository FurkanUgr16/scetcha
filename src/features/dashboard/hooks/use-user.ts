import { useMutation, useQuery } from '@tanstack/react-query'
import { useQueryClient, queryOptions } from '@tanstack/react-query'
import * as z from 'zod'
import { userSchema } from '../components/user-settings'
import { deleteUser, updateUser } from '../data/user'
import { toast } from 'sonner'
import { useRouter } from '@tanstack/react-router'
import { authClient } from '#/lib/auth-client'

export const useUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const { data, error } = await authClient.getSession()

      if (error) throw error

      return data?.user
    },
  })
}
type userPayload = z.infer<typeof userSchema>

export const useUpdateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: userPayload) => {
      return await updateUser({ data })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] })
      toast.success('User settings updated successfully')
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

export const useUserDelete = () => {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: async (email: string) => {
      await deleteUser({ data: { email } })
    },
    onSettled: () => {
      queryClient.clear()
      router.navigate({ to: '/signup' })
    },
    onError: (error) => {
      if (!error.message.includes('ResourceNotFound')) {
        toast.error(error.message)
      }
    },
  })
}
