import type { ProjectExecution } from '../../types/project-type'
import { calculateVideoCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeVideoModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'

import { JobStatus } from '#/generated/prisma/enums'
import { alibabaVideoModels } from './alibabaVideoModels'

type AlibabaVideoData = {
  selectedModelId: string
  resolution: '720p' | '1080p'
  duration: number
  aspectRatio: string
}

export const alibabaVideoExecutor: ProjectExecution<AlibabaVideoData> = async ({
  context,
  data,
  nodeId,
  publish,
  step,
  userId,
}) => {
  const { selectedModelId, resolution, duration, aspectRatio } = data

  const model = alibabaVideoModels.find((m) => m.id === selectedModelId)
  if (!model) throw new NonRetriableError(`Model not found: ${selectedModelId}`)

  const cost = calculateVideoCredits(model, { duration, resolution })

  const referenceImageUrl = context.referenceImageUrl as string | undefined
  const isImageToVideo = !!referenceImageUrl && !!model.imageToVideoId
  const isVideoEdit = !!model.videoEditId

  const executionModelId = isImageToVideo
    ? model.imageToVideoId
    : isVideoEdit
      ? model.videoEditId
      : model.id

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
        modelId: executionModelId as string,
        input: {
          prompt: context.prompt as string,
          ...(referenceImageUrl && { image_urls: [...referenceImageUrl] }),
          duration,
          aspect_ratio: aspectRatio,
          resolution,
        },
      })

      await step.run('ingest-credits', async () => {
        await polarClient.events.ingest({
          events: [
            {
              name: 'alibaba-video-generation',
              externalCustomerId: userId,
              metadata: {
                cost,
                duration,
                resolution,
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
