import type { Model } from '../types/model-type'

export type ImageModel = Model & {
  editId: string
  resolutionOptions?: {
    '1k'?: number
    '2k'?: number
    '4k'?: number
  }

  qualityOptions?: Record<'low' | 'medium' | 'high', number>
  aspectRatios?: string[]
}

export const withImageProvider = (
  provider: string,
  models: Omit<ImageModel, 'modelProvider'>[],
): ImageModel[] => {
  return models.map((model) => ({ ...model, modelProvider: provider }))
}
