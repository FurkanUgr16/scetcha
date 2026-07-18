import type { Model } from '../types/model-type'

export type ImageModel = Model & {
  modelType: 'textToImage' | 'imageEdit'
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

export type VideoType = {
  video: {
    url: string
    content_type: 'video/mp4'
    file_name?: string
    file_size?: number
  }
}
