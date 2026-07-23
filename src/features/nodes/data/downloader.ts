import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

export const imageDownloaderServerFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ imageUrl: z.url() }))
  .handler(async ({ data }) => {
    const response = await fetch(data.imageUrl)
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`)
    }
    const arrayBuffer = await response.arrayBuffer()
    const base64 = Buffer.from(arrayBuffer).toString('base64')
    const contentType = response.headers.get('content-type') ?? 'image/jpeg'
    return { base64, contentType }
  })

export const videoDownloaderServerFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ videoUrl: z.url() }))
  .handler(async ({ data }) => {
    const response = await fetch(data.videoUrl)
    if (!response.ok) {
      throw new Error(`Failed to fetch video: ${response.statusText}`)
    }
    const arrayBuffer = await response.arrayBuffer()
    const base64 = Buffer.from(arrayBuffer).toString('base64')
    const contentType = response.headers.get('content-type') ?? 'video/mp4'
    return { base64, contentType }
  })
