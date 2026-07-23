import { useMutation } from '@tanstack/react-query'
import {
  imageDownloaderServerFn,
  videoDownloaderServerFn,
} from '../../data/downloader'

type TriggerDownloadProps = {
  base64: string
  contentType: string
  filename: string
}

const triggerImageDownload = async ({
  base64,
  contentType,
  filename,
}: TriggerDownloadProps) => {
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
      const filename =
        imageUrl.split('/').pop()?.split('?')[0] || `image-${Date.now()}.jpeg`
      await triggerImageDownload({ base64, contentType, filename })
    },
  })
}

export const useVideoDownload = () => {
  return useMutation({
    mutationFn: async (videoUrl: string) => {
      const result = await videoDownloaderServerFn({ data: { videoUrl } })
      return { ...result, videoUrl }
    },
    onSuccess: async ({ base64, contentType, videoUrl }) => {
      const filename =
        videoUrl.split('/').pop()?.split('?')[0] || `video-${Date.now()}.mp4`
      await triggerImageDownload({ base64, contentType, filename })
    },
  })
}
