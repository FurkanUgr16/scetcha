import type { VideoModel } from '../type'
import { withVideoProvider } from '../type'

export const googleVideoModels: VideoModel[] = withVideoProvider('google', [
  {
    id: 'fal-ai/veo3.1',
    modelName: 'Google Veo 3.1 (Text to Video)',
    modelType: 'textToVideo',
    baseConst: 0.2,
    duration: 4 | 6 | 8,
    resolutionOptions: {
      '720p': 1,
      '1080p': 1,
      '4k': 2,
    },
    withAudio: true,
    audioResolutionOptions: {
      '720p': 2,
      '1080p': 2,
      '4k': 3,
    },
  },
])
