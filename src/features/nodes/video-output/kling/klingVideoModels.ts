import type { VideoModel } from '../type'
import { withVideoProvider } from '../type'

export const klingVideoModels: VideoModel[] = withVideoProvider('kling', [
  {
    id: 'fal-ai/kling-video/v3/turbo/standard/text-to-video',
    imageToVideoId: 'fal-ai/kling-video/v3/turbo/standard/image-to-video',
    modelName: 'Kling V3 Turbo',
    baseConst: 0.112,
    durationRange: { min: 3, max: 15 },
    durationFormat: 'string',
    resolutionOptions: {},
    aspectRatios: ['1:1', '16:9', '9:16'],
    withAudio: false,
  },
  {
    id: 'fal-ai/kling-video/v3/turbo/pro/text-to-video',
    imageToVideoId: 'fal-ai/kling-video/v3/turbo/pro/image-to-video',
    modelName: 'Kling V3 Turbo Pro',
    baseConst: 0.14,
    durationRange: { min: 3, max: 15 },
    durationFormat: 'string',
    resolutionOptions: {},
    aspectRatios: ['1:1', '16:9', '9:16'],
    withAudio: false,
  },
])
