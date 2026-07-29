import { fal } from '@fal-ai/client'
import { createServerFn } from '@tanstack/react-start'
import * as z from 'zod'
import { projectFnMiddeware } from '#/features/dashboard/middleware/project'
import type { ImageOutput, VideoOutput } from '@fal-ai/client/endpoints'

fal.config({
  credentials: process.env.FAL_KEY,
})

const imageModelExecutionSchema = z.object({
  modelId: z.string(),
  input: z.object({
    prompt: z.string(),
    image_urls: z.array(z.string()).optional(),
    aspect_ratio: z.string().optional(),
    resolution: z.string().optional(),
    quality: z.enum(['low', 'medium', 'high']).optional(),
    output_format: z.enum(['png', 'jpeg']).default('jpeg'),
  }),
})

export const executeImageModel = createServerFn({ method: 'POST' })
  .validator(imageModelExecutionSchema)
  .middleware([projectFnMiddeware])
  .handler(async ({ data, context }) => {
    const { customer, user } = context
    if (!user) throw new Error('UNAUTHORIZED')

    if (
      !customer.activeSubscriptions ||
      customer.activeSubscriptions.length === 0
    ) {
      throw new Error(
        'You need to have an active subscription to use this model.',
      )
    }

    const { modelId, input } = data

    const result = await fal.subscribe(modelId, { input })

    return result as unknown as ImageOutput
  })

const videoModelExecutionSchema = z.object({
  modelId: z.string(),
  input: z.object({
    prompt: z.string(),
    image_urls: z.array(z.string()).optional(),
    image_url: z.string().optional(),
    video_url: z.string().optional(),
    resolution: z.string().optional(),
    duration: z.union([z.string(), z.number()]),
    aspect_ratio: z.string().optional(),
    last_frame_url: z.string().optional(),
    first_frame_url: z.string().optional(),
  }),
})

export const executeVideoModel = createServerFn({ method: 'POST' })
  .validator(videoModelExecutionSchema)
  .middleware([projectFnMiddeware])
  .handler(async ({ data, context }) => {
    const { customer, user } = context
    if (!user) throw new Error('UNAUTHORIZED')

    if (
      !customer.activeSubscriptions ||
      customer.activeSubscriptions.length === 0
    ) {
      throw new Error(
        'You need to have an active subscription to use this model.',
      )
    }

    const { modelId, input } = data

    const result = await fal.subscribe(modelId, { input })

    return result as unknown as VideoOutput
  })
