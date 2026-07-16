export type VideoModel = {
  modelProvider: string
  id: string
  modelName: string
  modelType:
    | 'textToVideo'
    | 'imageToVideo'
    | 'firstLastFrameToVideo'
    | 'extendVideo'
    | 'referenceToVideo'
  baseConst: number
  duration: number
  resolutionOptions?: {
    '720p': number
    '1080p': number
  }
}

export const withVideoProvider = (
  provider: string,
  models: VideoModel[],
): VideoModel[] => {
  return models.map((model) => ({ ...model, modelProvider: provider }))
}
