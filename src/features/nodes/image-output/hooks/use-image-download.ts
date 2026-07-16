import { useMutation } from '@tanstack/react-query'
import { imageDownloaderServerFn } from '../../data/image-downloader'

type TriggerImageDownloadProps = {
  base64: string
  contentType: string
  filename: string
}

const triggerImageDownload = async ({
  base64,
  contentType,
  filename,
}: TriggerImageDownloadProps) => {
  const link = document.createElement('a')
  link.href = `data:${contentType};base64,${base64}`
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export const useImageDownload = () => {
  return useMutation({
    mutationFn: async (imageUrl: string) => {
      const result = await imageDownloaderServerFn({ data: { imageUrl } })
      return { ...result, imageUrl }
    },
    onSuccess: async ({ base64, contentType, imageUrl }) => {
      const fileName =
        imageUrl.split('/').pop()?.split('?')[0] || `image-${Date.now()}.jpeg`
      await triggerImageDownload({ base64, contentType, filename: fileName })
    },
  })
}
