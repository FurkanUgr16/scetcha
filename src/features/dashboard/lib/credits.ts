import type { ImageModel } from '#/features/nodes/image-output/type'
import type { VideoModel } from '#/features/nodes/video-output/type'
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

type CostImageParams = {
  resolution?: '1k' | '2k' | '4k'
  quality?: 'low' | 'medium' | 'high'
}

export const calculateImageCredits = (
  model: ImageModel,
  params: CostImageParams,
) => {
  const { resolution, quality } = params

  const resolutionCost = model.resolutionOptions?.[resolution ?? '1k'] ?? 1

  const qualityCost = model.qualityOptions?.[quality ?? 'high'] ?? 1

  const totalCost = Math.round(
    model.baseConst * 100 * resolutionCost * qualityCost,
  )

  return Math.ceil(totalCost)
}

type CostVideoParams = {
  resolution?: '720p' | '1080p' | '4k'
  duration: number
  withAudio?: boolean
}

export const calculateVideoCredits = (
  model: VideoModel,
  params: CostVideoParams,
) => {
  const { duration, withAudio, resolution } = params

  const optionsMap = withAudio
    ? model.audioResolutionOptions
    : model.resolutionOptions

  const resolutionCost = optionsMap?.[resolution ?? '720p'] ?? 1

  const totalCost = Math.round(
    model.baseConst * 100 * resolutionCost * duration,
  )

  return Math.ceil(totalCost)
}
