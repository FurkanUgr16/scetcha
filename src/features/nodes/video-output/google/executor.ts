import type { ProjectExecution } from '../../types/project-type'
import { googleVideoModels } from './googleVideoModels'
import { calculateVideoCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'
import type { VideoType } from '../../image-output/type'
import { JobStatus } from '#/generated/prisma/enums'

type GoogeVideoData = {
  selectedModelId: (typeof googleVideoModels)[number]['id']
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
  const model = googleVideoModels.find((m) => m.id === data.selectedModelId)

  const { resolution, duration, selectedModelId, withAudio, aspectRatio } = data

  console.log('selectedModelId', selectedModelId)
  console.log('model', model)

  if (!model) {
    throw new NonRetriableError(`Unknown model: ${data.selectedModelId}`)
  }

  const cost = calculateVideoCredits(model, { duration, resolution, withAudio })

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

      const execute = await executeModel({
        data: {
          modelId: model.id,
          input: {
            prompt: context.prompt as string,
            referenceImageUrl: context.referenceImageUrl as string,
            aspectRatio,
            resolution,
            duration,
          },
        },
      })

      await step.run('ingest-credits', async () => {
        await polarClient.events.ingest({
          events: [
            {
              name: 'google-video-generation',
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
        videoUrl: result.video.url,
      })

      return execute as unknown as Awaited<VideoType>
    } catch (error) {
      await publish({
        status: JobStatus.FAILED,
        nodeId,
      })

      throw new NonRetriableError((error as Error).message)
    }
  })

  return { ...context, videoUrl: result.video.url }
}
