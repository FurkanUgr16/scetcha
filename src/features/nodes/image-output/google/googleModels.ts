import type { ImageModel } from '../type'
import { withImageProvider } from '../type'

export const googleModels: ImageModel[] = withImageProvider('google', [
  {
    id: 'fal-ai/nano-banana',
    modelName: 'Nano Banana',
    editId: 'fal-ai/nano-banana/edit',
    baseConst: 0.039,
  },

  {
    id: 'google/nano-banana-2-lite',
    modelName: 'Nano Banana 2 Lite',
    editId: 'google/nano-banana-lite/edit',
    baseConst: 0.3125,
  },
  {
    id: 'fal-ai/nano-banana-2',
    modelName: 'Nano Banana 2',
    editId: 'fal-ai/nano-banana-2/edit',
    baseConst: 0.08,
    resolutionOptions: {
      '1k': 1,
      '2k': 1.5,
      '4k': 2,
    },
  },
  {
    id: 'fal-ai/nano-banana-pro',
    modelName: 'Nano Banana Pro',
    editId: 'fal-ai/nano-banana-pro/edit',
    baseConst: 0.15,
    resolutionOptions: {
      '1k': 1,
      '2k': 1,
      '4k': 2,
    },
  },
] as const)
