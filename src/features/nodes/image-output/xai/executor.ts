import type { ProjectExecution } from '../../types/project-type'
import { xaiModels } from './xaiModels'
import { calculateImageCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeImageModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'
import { JobStatus } from '#/generated/prisma/enums'

type XAIImageData = {
  selectedModelId: (typeof xaiModels)[number]['id']
  resolution: '1k' | '2k'
  aspectRatio:
    | '1:1'
    | '16:9'
    | '9:16'
    | '4:3'
    | '3:4'
    | '9:19.5'
    | '19.5:9'
    | '9:20'
    | '1:2'
}

export const XaiExecutor: ProjectExecution<XAIImageData> = async ({
  data,
  context,
  publish,
  nodeId,
  step,
  userId,
}) => {
  const { selectedModelId, resolution, aspectRatio } = data
  const model = xaiModels.find((m) => m.id === selectedModelId)

  if (!model) {
    throw new NonRetriableError(`Unknown model: ${selectedModelId}`)
  }

  const cost = calculateImageCredits(model, { resolution })
  const referenceImageUrl = context.referenceImageUrl as string | undefined
  const isEdit = !!model.editId && !!referenceImageUrl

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

      await step.run('ingest-credits', async () => {
        const ingested = await polarClient.events.ingest({
          events: [
            {
              name: 'xai-image-gen',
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

  console.log('result', result)

  console.log('context', context)

  return { ...context, imageUrl }
}
