import type { ProjectExecution } from '../../types/project-type'
import { googleVideoModels } from './googleVideoModels'
import { calculateVideoCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeVideoModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'
import { JobStatus } from '#/generated/prisma/enums'

type GoogeVideoData = {
  selectedModelId: string
  resolution: '720p' | '1080p' | '4k'
  duration: 4 | 6 | 8
  withAudio: boolean
  aspectRatio: '16:9' | '9:16'
}

export const googleVideoExecutor: ProjectExecution<GoogeVideoData> = async ({
  data,
  nodeId,
  context,
  step,
  userId,
  publish,
}) => {
  const { resolution, duration, selectedModelId, withAudio, aspectRatio } = data

  const model = googleVideoModels.find((m) => m.id === selectedModelId)
  console.log('selectedModelId', selectedModelId)
  console.log('model', model)

  if (!model) {
    throw new NonRetriableError(`Unknown model: ${selectedModelId}`)
  }

  const cost = calculateVideoCredits(model, { duration, resolution, withAudio })

  const referenceImageUrl = context.referenceImageUrl as string | undefined
  const firstFrameUrl = context.firstFrameUrl as string | undefined
  const lastFrameUrl = context.lastFrameUrl as string | undefined
  const videoUrl = context.videoUrl as string | undefined

  const isExtend = !!videoUrl && !!model.extendVideoId

  const isFirstLastFrame =
    !!firstFrameUrl && !!lastFrameUrl && !!model.firstLastFrameToVideoId

  const isImageToVideo = !!referenceImageUrl && !!model.imageToVideoId

  const hasAcceptMultipleImages = model.hasAcceptMultipleImages ?? false

  const executionModelId = isExtend
    ? model.extendVideoId
    : isFirstLastFrame
      ? model.firstLastFrameToVideoId
      : isImageToVideo
        ? model.imageToVideoId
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
          ...(isImageToVideo && hasAcceptMultipleImages
            ? { image_urls: [...referenceImageUrl] }
            : { image_url: referenceImageUrl }),
          ...(isFirstLastFrame && {
            first_frame_url: firstFrameUrl,
            last_frame_url: lastFrameUrl,
          }),
          ...(isExtend && { videoUrl }),
          aspect_ratio: aspectRatio,
          resolution,
          duration:
            model.durationFormat === 'string' ? String(duration) : duration,
        },
      })

      if (!response.url) {
        throw new NonRetriableError('Failed to generate video')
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
          name: 'google-video-generation',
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
