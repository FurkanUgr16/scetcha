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
          ...(referenceImageUrl && { image_url: referenceImageUrl }),
          aspect_ratio: aspectRatio,
          duration:
            model.durationFormat === 'string' ? String(duration) : duration,
        },
      })

      await step.run('ingest-credits', async () => {
        await polarClient.events.ingest({
          events: [
            {
              name: 'kling-video-generation',
              externalCustomerId: userId,
              metadata: {
                cost,
                duration,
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
