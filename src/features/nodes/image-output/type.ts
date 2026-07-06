export type Model = {
  modelProvider: string
  id: string
  modelName: string
  modelType: 'textToImage' | 'imageEdit' | 'textToVideo' | 'imageToVideo'
  baseConst: number
  resolutionOptions?: {
    '1k': number
    '2k': number
    '4k': number
  }

  qualityOptions?: {
    low: number
    medium: number
    high: number
  }
}

export const withProvider = (
  provider: string,
  models: Omit<Model, 'modelProvider'>[],
) => {
  return models.map((model) => ({ ...model, modelProvider: provider }))
}
