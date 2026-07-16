import { withImageProvider } from '../type'
import type { ImageModel } from '../type'

export const xaiModels: ImageModel[] = withImageProvider('xai', [
  {
    id: 'xai/grok-imagine-image',
    modelName: 'Grok Imagine',
    modelType: 'textToImage',
    baseConst: 0.05,
    resolutionOptions: {
      '1k': 1,
      '2k': 1.4,
    },
  },
  {
    id: 'xai/grok-imagine-image/edit',
    modelName: 'Grok Imagine Edit',
    modelType: 'imageEdit',
    baseConst: 0.05,
    resolutionOptions: {
      '1k': 1,
      '2k': 1.4,
    },
  },
  {
    id: 'xai/grok-imagine-image/quality/text-to-image',
    modelName: 'Grok Imagine Image Quality',
    modelType: 'textToImage',
    baseConst: 0.05,
    resolutionOptions: {
      '1k': 1,
      '2k': 1.4,
    },
  },
  {
    id: 'xai/grok-imagine-image/quality/edit',
    modelName: 'Grok Imagine Image Quality Edit',
    modelType: 'imageEdit',
    baseConst: 0.05,
    resolutionOptions: {
      '1k': 1,
      '2k': 1.4,
    },
  },
])
