import type { ImageModel } from '../type'
import { withImageProvider } from '../type'

export const openAiModels: ImageModel[] = withImageProvider('openai', [
  {
    id: 'openai/gpt-image-2',
    modelName: 'GPT Image 2',
    editId: 'openai/gpt-image-2/edit',
    baseConst: 0.211,
    resolutionOptions: {
      '1k': 1,
      '2k': 1.05,
      '4k': 1.9,
    },

    qualityOptions: {
      low: 0.08,
      medium: 0.29,
      high: 1,
    },
  },
] as const)
