import type { ProjectExecution } from '../../types/project-type'
import { calculateVideoCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeVideoModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'
import { JobStatus } from '#/generated/prisma/enums'
import { klingVideoModels } from './klingVideoModels'

type KlingVideoData = {
  selectedModelId: string
  duration: number
  aspectRatio: '1:1' | '16:9' | '9:16'
}

export const klingVideoExecutor: ProjectExecution<KlingVideoData> = async ({
  context,
  data,
  nodeId,
  publish,
  step,
  userId,
}) => {
  const { selectedModelId, duration, aspectRatio } = data

  const model = klingVideoModels.find((model) => model.id === selectedModelId)

  if (!model) {
    throw new NonRetriableError(`Unknown model: ${selectedModelId}`)
  }

  const cost = calculateVideoCredits(model, { duration })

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
          ...(referenceImageUrl && { image_url: referenceImageUrl }),
          aspect_ratio: aspectRatio,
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
          name: 'alibaba-video-generation',
          externalCustomerId: userId,
          metadata: {
            cost,
            modelId: model.id,
            aspectRatio,
            duration,
          },
        },
      ],
    })
  })

  return { ...context, videoUrl: result }
}
