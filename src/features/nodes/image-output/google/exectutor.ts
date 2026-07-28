import type { ProjectExecution } from '../../types/project-type'
import { googleModels } from './googleModels'
import { calculateImageCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'
import type { ImagesType } from '../type'
import { JobStatus } from '#/generated/prisma/enums'

type GoogleImageData = {
  selectedModelId: (typeof googleModels)[number]['id']
  resolution: '1k' | '2k' | '4k'
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4'
}

export const GoogleImageExecutor: ProjectExecution<GoogleImageData> = async ({
  data,
  nodeId,
  context,
  step,
  userId,
  publish,
}) => {
  const model = googleModels.find((m) => m.id === data.selectedModelId)
  const { resolution, aspectRatio } = data

  if (!model) {
    throw new NonRetriableError(`Unknown model: ${data.selectedModelId}`)
  }

  const cost = calculateImageCredits(model, { resolution })
  const referenceImageUrl = context.referenceImageUrl as string | undefined
  const isEdit = !!referenceImageUrl && !!model.editId

  const executionModelId = isEdit ? model.editId : model.id

  const balance = await step.run('check-balance', async () => {
    const state = await polarClient.customers.getStateExternal({
      externalId: userId,
    })
    console.log('state', state)
    return state?.activeMeters[0]?.balance ?? 0
  })

  console.log('balance', balance, 'cost', cost)

  if (balance < cost) {
    throw new NonRetriableError('Insufficient balance')
  }

  console.log('context', context)

  // fal ai
  const result = await step.run(`generate-${nodeId}`, async () => {
    try {
      await publish({
        nodeId,
        status: JobStatus.PENDING,
      })
      const execute = await executeModel({
        data: {
          modelId: executionModelId,
          input: {
            prompt: context.prompt as string,
            referenceImageUrl,
            resolution,
            aspectRatio,
          },
        },
      })

      await step.run('ingest-credits', async () => {
        const ingested = await polarClient.events.ingest({
          events: [
            {
              name: 'google-image-gen',
              externalCustomerId: userId,
              metadata: {
                cost,
                modelId: model.id,
                resolution,
                aspectRatio,
              },
            },
          ],
        })
        console.log('ingested', ingested)
        return ingested
      })

      await publish({
        nodeId,
        status: JobStatus.COMPLETED,
        imageUrl,
      })

      return execute as unknown as Awaited<ImagesType>
    } catch (error) {
      await publish({
        nodeId,
        status: JobStatus.FAILED,
      })
      throw new NonRetriableError((error as Error).message)
    }
  })
  const imageUrl = result.images[0]?.url

  console.log('imageUrl', imageUrl)

  console.log('result', result)

  // credits ingestion

  console.log('context', context, 'result', result)

  return { ...context, imageUrl }
}
