import { withImageProvider } from '../type'
import type { ImageModel } from '../type'

export const xaiModels: ImageModel[] = withImageProvider('xai', [
  {
    id: 'xai/grok-imagine-image',
    modelName: 'Grok Imagine',
    editId: 'xai/grok-imagine-image/edit',
    baseConst: 0.05,
    resolutionOptions: {
      '1k': 1,
      '2k': 1.4,
    },
    aspectRatios: [
      '2:1',
      '20:9',
      '19.5:9',
      '16:9',
      '4:3',
      '3:2',
      '1:1',
      '2:3',
      '3:4',
      '9:16',
      '9:19.5',
      '9:20',
      '1:2',
    ],
  },
  {
    id: 'xai/grok-imagine-image/quality/text-to-image',
    modelName: 'Grok Imagine Image Quality',
    editId: 'xai/grok-imagine-image/quality/edit',
    baseConst: 0.05,
    resolutionOptions: {
      '1k': 1,
      '2k': 1.4,
    },
    aspectRatios: [
      '2:1',
      '20:9',
      '19.5:9',
      '16:9',
      '4:3',
      '3:2',
      '1:1',
      '2:3',
      '3:4',
      '9:16',
      '9:19.5',
      '9:20',
      '1:2',
    ],
  },
])
