import type { ProjectExecution } from '../../types/project-type'
import { googleModels } from './googleModels'
import { getCredits } from '#/features/dashboard/lib/credits'
import { calculateCredits } from '#/features/dashboard/lib/credits'
import { NonRetriableError } from 'inngest'

type GoogleImageData = {
  selectedModelId: (typeof googleModels)[number]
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
  const model = googleModels.find((m) => m.id === data.selectedModelId.id)
  const resolution = data.resolution
  const aspectRatio = data.aspectRatio

  if (!model) {
    throw new Error(`Unknown model: ${data.selectedModelId}`)
  }

  const cost = calculateCredits(model, { resolution })

  const balance = await step.run('check-balance', async () => {
    const credits = await getCredits()
    return credits?.result?.items[0]?.balance
  })

  if (balance < cost) {
    throw new NonRetriableError('Insufficient balance')
  }

  // fal ai
  const result = await step.run(`generate-${nodeId}`, async () => {})

  // credits ingestion
  await step.run('ingest-credits', async () => {})
}
