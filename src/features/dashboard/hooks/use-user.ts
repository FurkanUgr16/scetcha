import { useMutation, useQuery } from '@tanstack/react-query'
import { useQueryClient } from '@tanstack/react-query'
import { deleteUser, updateUser } from '../data/user'
import { toast } from 'sonner'
import { useRouter } from '@tanstack/react-router'
import { authClient } from '#/lib/auth-client'
import { convertToBase64 } from '../lib/convertToBase64'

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

export const useUpdateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      fullName,
      image,
    }: {
      fullName: string
      image?: File
    }) => {
      if (image) {
        const base = await convertToBase64(image)
        return await updateUser({
          data: {
            fullName,
            base,
            contentType: image.type,
            fileName: image.name,
          },
        })
      }
      return await updateUser({ data: { fullName } })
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
