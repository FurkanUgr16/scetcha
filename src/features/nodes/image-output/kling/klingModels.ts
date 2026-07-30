import type { ImageModel } from '../type'
import { withImageProvider } from '../type'

export const klingModels: ImageModel[] = withImageProvider('kling', [
  {
    id: 'fal-ai/kling-image/v3/text-to-image',
    modelName: 'Kling Image v3',
    editId: 'fal-ai/kling-image/v3/image-to-image',
    baseConst: 0.028,
    resolutionOptions: {
      '1k': 1,
      '2k': 1,
    },
    aspectRatios: ['16:9', '9:16', '1:1', '4:3', '3:4', '3:2', '2:3', '21:9'],
  },

  {
    id: 'fal-ai/kling-image/o3/text-to-image',
    modelName: 'Kling Image O3',
    editId: 'fal-ai/kling-image/o3/image-to-image',
    baseConst: 0.028,
    resolutionOptions: {
      '1k': 1,
      '2k': 1,
      '4k': 2,
    },
    aspectRatios: ['16:9', '9:16', '1:1', '4:3', '3:4', '3:2', '2:3', '21:9'],
  },
] as const)
