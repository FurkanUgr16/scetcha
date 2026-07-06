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
  quality?: 'low' | 'medium' | 'high'
}
export const calculateCredits = (model: Model, params: CostParams) => {
  const { resolution, duration, quality } = params
  const baseCost = Math.ceil(model.baseConst * 100)

  const resolutionCost = model.resolutionOptions?.[resolution ?? '1k'] ?? 1

  const qualityCost = model.qualityOptions?.[quality ?? 'high'] ?? 1

  const durationCost = duration ?? 0

  let totalCost = baseCost * resolutionCost

  if (durationCost && durationCost > 0) {
    return totalCost * durationCost
  } else if (qualityCost) {
    return totalCost * qualityCost
  }

  return Math.ceil(totalCost * 100)
}
