import { fal } from '@fal-ai/client'
import type { ImageOutput, VideoOutput } from '@fal-ai/client/endpoints'

export const falAi = () => {
  fal.config({
    credentials: process.env.FAL_KEY,
  })

  return fal
}

const falClient = falAi()

type ImageInputType = {
  modelId: string
  input: {
    prompt: string
    image_urls?: string[]
    aspect_ratio?: string
    resolution?: string
    quality?: 'low' | 'medium' | 'high'
    output_format?: 'png' | 'jpeg'
  }
}

export async function executeImageModel({
  input,
  modelId,
}: ImageInputType): Promise<ImageOutput> {
  const res = await fal.subscribe(modelId, { input })

  return res as unknown as ImageOutput
}

type VideoInputType = {
  modelId: string
  input: {
    prompt: string
    image_urls?: string[]
    image_url?: string
    video_url?: string
    resolution?: string
    duration: string | number
    aspect_ratio?: string
    last_frame_url?: string
    first_frame_url?: string
  }
}

export async function executeVideoModel({
  input,
  modelId,
}: VideoInputType): Promise<VideoOutput> {
  const res = await fal.subscribe(modelId, { input })

  return res as unknown as VideoOutput
}
