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
        modelId: executionModelId as string,
        input: {
          prompt: context.prompt as string,
          ...(referenceImageUrl && { image_urls: [...referenceImageUrl] }),
          duration,
          aspect_ratio: aspectRatio,
          resolution,
        },
      })

      if (!response.url) {
        throw new NonRetriableError('No video URL returned')
      }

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
          name: 'alibaba-video-generation',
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
