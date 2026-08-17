import type { ProjectExecution } from '../../types/project-type'
import { klingModels } from './klingModels'
import { calculateImageCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeImageModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'

import { JobStatus } from '#/generated/prisma/enums'

type KlingImageData = {
  selectedModelId: string
  resolution: '1k' | '2k' | '4k'
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4' | '3:2' | '2:3' | '21: 9'
}

export const KlingImageExecutor: ProjectExecution<KlingImageData> = async ({
  data,
  context,
  nodeId,
  publish,
  step,
  userId,
}) => {
  const { resolution, aspectRatio, selectedModelId } = data
  const model = klingModels.find((m) => m.id === selectedModelId)

  if (!model) {
    throw new NonRetriableError(`Unknown model: ${selectedModelId}`)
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

  if (balance < cost) {
    throw new NonRetriableError('Insufficient balance')
  }

  console.log('context', context)

  const result = await step.run(`generate-${nodeId}`, async () => {
    try {
      await publish({
        nodeId,
        status: JobStatus.PENDING,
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

      const execute = await executeImageModel({
        modelId: executionModelId,
        input: {
          prompt: context.prompt as string,
          image_urls: referenceImageUrl ? [referenceImageUrl] : undefined,
          aspect_ratio: aspectRatio,
          resolution,
          output_format: 'jpeg',
        },
      })

      await step.run('ingest-credits', async () => {
        const ingested = await polarClient.events.ingest({
          events: [
            {
              name: 'kling-image-gen',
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

      return execute
    } catch (error) {
      await publish({
        nodeId,
        status: JobStatus.FAILED,
      })
      throw new NonRetriableError((error as Error).message)
    }
  })
  const imageUrl = result.url

  console.log('imageUrl', imageUrl)

  console.log('context', context, 'result', result)

  return { ...context, imageUrl }
}
