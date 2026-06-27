import type { ProjectExecution } from '../../types/project-type'
import { googleModels } from './googleModels'
import { calculateCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'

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
}) => {
  const model = googleModels.find((m) => m.id === data.selectedModelId)
  const resolution = data.resolution
  const aspectRatio = data.aspectRatio

  if (!model) {
    throw new Error(`Unknown model: ${data.selectedModelId}`)
  }

  const cost = calculateCredits(model, { resolution })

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
    const execute = await executeModel({
      modelId: model.id,
      input: {
        prompt: context.prompt as string,
        referenceImageUrl: context.referenceImageUrl as string | undefined,
        resolution,
        aspectRatio,
      },
    })
    return execute
  })

  console.log('result', result)

  // credits ingestion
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

  return { ...context, imageUrl: result?.images[0]?.url }
}
