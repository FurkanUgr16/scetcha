import type { ImageModel } from '../type'
import { withImageProvider } from '../type'

export const klingModels: ImageModel[] = withImageProvider('kling', [
  {
    id: 'fal-ai/kling-image/v3/text-to-image',
    modelName: 'Kling Image v3',
    modelType: 'textToImage',
    baseConst: 0.028,
    resolutionOptions: {
      '1k': 1,
      '2k': 1,
    },
  },
  {
    id: 'fal-ai/kling-image/v3/image-to-image',
    modelName: 'Kling Image v3 Edit',
    modelType: 'imageEdit',
    baseConst: 0.028,
    resolutionOptions: {
      '1k': 1,
      '2k': 1,
    },
  },
  {
    id: 'fal-ai/kling-image/o3/text-to-image',
    modelName: 'Kling Image O3',
    modelType: 'textToImage',
    baseConst: 0.028,
    resolutionOptions: {
      '1k': 1,
      '2k': 1,
      '4k': 2,
    },
  },
  {
    id: 'fal-ai/kling-image/o3/image-to-image',
    modelName: 'Kling Image O3 Edit',
    modelType: 'textToImage',
    baseConst: 0.028,
    resolutionOptions: {
      '1k': 1,
      '2k': 1,
      '4k': 2,
    },
  },
] as const)
