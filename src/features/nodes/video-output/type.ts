import type { Model } from '../types/model-type'

type ResolutionKey = '720p' | '1080p' | '4k'

export type VideoModel = Model & {
  modelType:
    | 'textToVideo'
    | 'imageToVideo'
    | 'firstLastFrameToVideo'
    | 'extendVideo'
    | 'referenceToVideo'
  durationOptions?: number[]
  durationRange?: { min: number; max: number }
  resolutionOptions: Partial<Record<ResolutionKey, number>>
  audioResolutionOptions?: Partial<Record<ResolutionKey, number>>
  withAudio?: boolean
}

export const withVideoProvider = (
  provider: string,
  models: Omit<VideoModel, 'modelProvider'>[],
): VideoModel[] => {
  return models.map((model) => ({ ...model, modelProvider: provider }))
}
