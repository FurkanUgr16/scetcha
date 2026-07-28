import type { ProjectExecution } from '../../types/project-type'
import { openAiModels } from './openaiModels'
import { calculateImageCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'
import type { SizeOption } from './node'
import { getResolutionConst } from './node'
import type { ImagesType } from '../type'
import { JobStatus } from '#/generated/prisma/enums'

type OpenAiImageData = {
  selectedModelId: string
  sizeOption: SizeOption
  quality: 'low' | 'medium' | 'high'
  width: number
  height: number
}

export const OpenAiExecutor: ProjectExecution<OpenAiImageData> = async ({
  data,
  context,
  nodeId,
  publish,
  step,
  userId,
}) => {
  const { sizeOption, quality, width, height, selectedModelId } = data
  const model = openAiModels.find((m) => m.id === selectedModelId)
  const resolution = getResolutionConst(width, height)

  if (!model) {
    throw new NonRetriableError(`Model not found: ${selectedModelId}`)
  }

  const cost = calculateImageCredits(model, { quality, resolution })

  const referenceImageUrl = context.referenceImageUrl as string | undefined
  const isEdit = !!referenceImageUrl && !!model.editId

  const executionModelId = isEdit ? model.editId : model.id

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
            quality,
          },
        },
      })

      await step.run('ingest-credits', async () => {
        const ingested = await polarClient.events.ingest({
          events: [
            {
              name: 'openai-image-gen',
              externalCustomerId: userId,
              metadata: {
                cost,
                model: model.id,
                resolution,
                quality,
                sizeOption,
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

  const imageUrl = result.images[0].url

  console.log('imageUrl', imageUrl)

  console.log('result', result)

  return { ...context, imageUrl }
}
