import type { ProjectExecution } from '../../types/project-type'
import { googleModels } from './googleModels'
import { calculateImageCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeImageModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'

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
          resolution,
          aspect_ratio: aspectRatio,
          output_format: 'jpeg',
        },
      })

      if (execute) {
        await polarClient.events.ingest({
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
      } else {
        throw new NonRetriableError('No image URL returned')
      }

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

  return { ...context, imageUrl }
}
