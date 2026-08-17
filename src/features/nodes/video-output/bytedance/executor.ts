import type { ProjectExecution } from '../../types/project-type'
import { calculateVideoCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeVideoModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'

import { JobStatus } from '#/generated/prisma/enums'
import { bytedanceVideoModels } from './videoModels'

type BytedanceVideoData = {
  selectedModelId: string
  resolution: '720p' | '1080p'
  duration: number
  withAudio: boolean
  aspectRatio: string
}

export const byteDanceVideoExecutor: ProjectExecution<
  BytedanceVideoData
> = async ({ context, data, nodeId, publish, step, userId }) => {
  const { resolution, duration, selectedModelId, withAudio, aspectRatio } = data

  const model = bytedanceVideoModels.find((m) => m.id === selectedModelId)

  if (!model) {
    throw new NonRetriableError(`Unknown model: ${selectedModelId}`)
  }

  const cost = calculateVideoCredits(model, {
    duration,
    withAudio,
    resolution,
  })

  const referenceImageUrl = context.referenceImageUrl as string | undefined

  const isImageToVideo = !!referenceImageUrl && !!model.imageToVideoId

  const executionModelId = isImageToVideo ? model.imageToVideoId : model.id

  await step.run('validate-user-and-balance', async () => {
    const customer = await polarClient.customers.getStateExternal({
      externalId: userId,
    })

    const hasActiveSub = (customer?.activeSubscriptions?.length ?? 0) > 0
    if (!hasActiveSub) {
      throw new NonRetriableError(
        'You need to have an active subscription to use this model.',
      )
    }

    const balance = customer?.activeMeters?.[0]?.balance ?? 0
    if (balance < cost) {
      throw new NonRetriableError(
        `Insufficient balance. Required: ${cost}, Available: ${balance}`,
      )
    }
  })

  const result = await step.run(`generate-${nodeId}`, async () => {
    try {
      await publish({
        status: JobStatus.PENDING,
        nodeId,
      })

      const response = await executeVideoModel({
        modelId: executionModelId,
        input: {
          prompt: context.prompt as string,
          ...(referenceImageUrl && { image_urls: [...referenceImageUrl] }),
          aspect_ratio: aspectRatio,
          resolution,
          duration:
            model.durationFormat === 'string' ? String(duration) : duration,
        },
      })

      await publish({
        nodeId,
        status: JobStatus.COMPLETED,
        videoUrl: response.url,
      })

      return response.url
    } catch (error) {
      await publish({
        status: JobStatus.FAILED,
        nodeId,
      })

      throw new NonRetriableError((error as Error).message)
    }
  })

  await step.run(`credit-${nodeId}`, async () => {
    await polarClient.events.ingest({
      events: [
        {
          name: 'bytedance-video-generation',
          externalCustomerId: userId,
          metadata: {
            cost,
            modelId: model.id,
            resolution,
            aspectRatio,
            duration,
          },
        },
      ],
    })
  })

  return { ...context, videoUrl: result }
}
