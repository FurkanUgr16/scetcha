import { setContext } from '@sentry/tanstackstart-react'
import { Type } from 'lucide-react'

export type Model = {
  modelProvider: string
  id: string
  modelName: string
  modelType: 'textToImage' | 'imageEdit' | 'textToVideo' | 'imageToVideo'
  baseConst: number
  resolutionOptions?: {
    '1k'?: number
    '2k'?: number
    '4k'?: number
  }

  qualityOptions?: Record<'low' | 'medium' | 'high', number>
}

export const withProvider = (
  provider: string,
  models: Omit<Model, 'modelProvider'>[],
) => {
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
