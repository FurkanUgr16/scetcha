import type { Model } from '#/features/nodes/image-output/type'
import { authClient } from '#/lib/auth-client'

export const getCredits = async () => {
  const { data: credits } = await authClient.usage.meters.list({
    query: {
      page: 1,
      limit: 1,
    },
  })
  return credits
}

type CostParams = {
  resolution?: '1k' | '2k' | '4k'
  duration?: number
}
export const calculateCredits = (model: Model, params: CostParams) => {
  const { resolution, duration } = params
  const baseCost = Math.ceil(model.baseConst * 100)
  const resolutionCost = model.resolutionOptions?.[resolution ?? '1k'] ?? 1
  const durationCost = duration ?? 0

  if (durationCost) {
    return baseCost * resolutionCost * durationCost
  }
  return baseCost * resolutionCost
}
