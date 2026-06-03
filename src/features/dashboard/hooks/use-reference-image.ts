import {
  useMutation,
  useQueryClient,
  //queryOptions,
  //useSuspenseQuery,
} from '@tanstack/react-query'
import {
  deleteReferenceImage,
  uploadReferenceImage,
  //getReferenceImage,
} from '../data/reference-image'
import { toast } from 'sonner'

// export const referenceImageQueryOptions = (nodeId: string) =>
//   queryOptions({
//     queryKey: ['referenceImage', nodeId],
//     queryFn: () => getReferenceImage({ data: { nodeId } }),
//   })

// export const useSuspenseGetReferenceImage = (nodeId: string) => {
//   return useSuspenseQuery(referenceImageQueryOptions(nodeId))
// }

export const useUploadReferenceImage = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ nodeId, file }: { nodeId: string; file: File }) => {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onloadend = () => {
          const result = reader.result as string
          resolve(result.split(',')[1])
        }
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      return uploadReferenceImage({
        data: {
          nodeId,
          name: file.name,
          size: file.size,
          mimeType: file.type,
          base64,
        },
      })
    },
    onSuccess: (data, { nodeId }) => {
      console.log('onSuccess triggered, data:', data) // ← ekle
      queryClient.invalidateQueries({
        queryKey: ['referenceImage', nodeId],
      })
    },
    onError: (error) => {
      console.error('mutation error', error.message)
      toast.error(error.message)
    },
  })
}

export const useDeleteReferenceImage = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (nodeId: string) => {
      await deleteReferenceImage({ data: { nodeId } })
    },
    onSuccess: (_, nodeId) => {
      queryClient.invalidateQueries({
        queryKey: ['referenceImage', nodeId],
      })
    },
  })
}
