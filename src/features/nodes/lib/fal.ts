import { fal } from '@fal-ai/client'
import { createServerFn } from '@tanstack/react-start'
import * as z from 'zod'
import { projectFnMiddeware } from '#/features/dashboard/middleware/project'

fal.config({
  credentials: process.env.FAL_KEY,
})

const modelExecutionSchema = z.object({
  modelId: z.string(),
  input: z.object({
    prompt: z.string(),
    referenceImageUrl: z.string().optional(),
    firstFrameUrl: z.string().optional(),
    lastFrameUrl: z.string().optional(),
    videoUrl: z.string().optional(),
    aspectRatio: z.string().optional(),
    resolution: z.string().optional(),
    quality: z.enum(['low', 'medium', 'high']).optional(),
    duration: z.number().optional(),
  }),
})

// type modelExecution = z.infer<typeof modelExecutionSchema>

export const executeModel = createServerFn({ method: 'POST' })
  .validator(modelExecutionSchema)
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

    return result
  })
