import type { ProjectExecution } from '../../types/project-type'
import { openAiModels } from './openaiModels'
import { calculateImageCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'
import { executeImageModel } from '../../lib/fal'
import { polarClient } from '#/lib/polar'
import type { SizeOption } from './node'
import { getResolutionConst } from './node'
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

  // validate user and balance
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

  //fal ai
  const result = await step.run(`generate-${nodeId}`, async () => {
    try {
      await publish({
        nodeId,
        status: JobStatus.PENDING,
      })

      const response = await executeImageModel({
        modelId: executionModelId,
        input: {
          prompt: context.prompt as string,
          image_urls: referenceImageUrl ? [referenceImageUrl] : undefined,
          resolution,
          quality,
          output_format: 'jpeg',
        },
      })

      await publish({
        nodeId,
        status: JobStatus.COMPLETED,
        imageUrl: response.url,
      })

      return response.url
    } catch (error) {
      await publish({
        nodeId,
        status: JobStatus.FAILED,
      })
      throw new NonRetriableError((error as Error).message)
    }
  })

  // credit calculation
  await step.run(`credit-${nodeId}`, async () => {
    await polarClient.events.ingest({
      events: [
        {
          name: 'openai-image-gen',
          externalCustomerId: userId,
          metadata: {
            cost,
            modelId: model.id,
            resolution,
            quality,
          },
        },
      ],
    })
  })

  return { ...context, imageUrl: result }
}
