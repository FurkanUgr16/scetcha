export type ImageModel = {
  modelProvider: string
  id: string
  modelName: string
  modelType: 'textToImage' | 'imageEdit'
  baseConst: number
  resolutionOptions?: {
    '1k'?: number
    '2k'?: number
    '4k'?: number
  }

  qualityOptions?: Record<'low' | 'medium' | 'high', number>
}

export const withImageProvider = (
  provider: string,
  models: Omit<ImageModel, 'modelProvider'>[],
): ImageModel[] => {
  return models.map((model) => ({ ...model, modelProvider: provider }))
}

export type ImagesType = {
  images: [
    {
      url: string
      content_type: 'image/jpeg'
      file_name?: string
      file_size?: number
      width?: number
      height?: number
    },
  ]
}
