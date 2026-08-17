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

  const balance = await step.run('check-balance', async () => {
    const state = await polarClient.customers.getStateExternal({
      externalId: userId,
    })
    return state?.activeMeters[0]?.balance ?? 0
  })
  if (balance < cost) {
    throw new NonRetriableError('Insufficient balance')
  }

  const result = await step.run(`generate-${nodeId}`, async () => {
    try {
      await publish({
        status: JobStatus.PENDING,
        nodeId,
      })

      const customer = await polarClient.customers.getStateExternal({
        externalId: userId,
      })

      if (
        !customer.activeSubscriptions ||
        customer.activeSubscriptions.length === 0
      ) {
        throw new NonRetriableError(
          'You need to have an active subscription to use this model.',
        )
      }

      const execute = await executeVideoModel({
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

      await step.run('ingest-credits', async () => {
        await polarClient.events.ingest({
          events: [
            {
              name: 'bytedance-video-generation',
              externalCustomerId: userId,
              metadata: {
                cost,
                duration,
                resolution,
                withAudio,
                aspectRatio,
              },
            },
          ],
        })
      })

      await publish({
        nodeId,
        status: JobStatus.COMPLETED,
        videoUrl: execute.url,
      })

      return execute
    } catch (error) {
      await publish({
        status: JobStatus.FAILED,
        nodeId,
      })

      throw new NonRetriableError((error as Error).message)
    }
  })

  return { ...context, videoUrl: result.url }
}
