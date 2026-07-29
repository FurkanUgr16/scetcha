import type { VideoModel } from '../type'
import { withVideoProvider } from '../type'

export const googleVideoModels: VideoModel[] = withVideoProvider('google', [
  {
    id: 'fal-ai/veo3.1',
    modelName: 'Veo 3.1',
    imageToVideoId: 'fal-ai/veo3.1/image-to-video',
    firstLastFrameToVideoId: 'fal-ai/veo3.1/first-last-frame-to-video',
    extendVideoId: 'fal-ai/veo3.1/extend-video',
    baseConst: 0.2,
    durationOptions: [4, 6, 8],
    durationFormat: 'string',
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

  {
    id: 'fal-ai/veo3.1/fast',
    modelName: 'Veo 3.1 (Fast)',
    imageToVideoId: 'fal-ai/veo3.1/fast/image-to-video',
    firstLastFrameToVideoId: 'fal-ai/veo3.1/fast/first-last-frame-to-video',
    durationFormat: 'string',
    extendVideoId: 'fal-ai/veo3.1/fast/extend-video',

    baseConst: 0.1,
    durationOptions: [4, 6, 8],
    resolutionOptions: {
      '720p': 1,
      '1080p': 1,
      '4k': 3,
    },
    withAudio: true,
    audioResolutionOptions: {
      '720p': 1.5,
      '1080p': 1.5,
      '4k': 3.5,
    },
  },

  {
    id: 'fal-ai/veo3.1/lite',
    modelName: 'Veo 3.1 (Lite) ',
    imageToVideoId: 'fal-ai/veo3.1/lite/image-to-video',
    firstLastFrameToVideoId: 'fal-ai/veo3.1/lite/first-last-frame-to-video',
    durationFormat: 'string',
    baseConst: 0.01,
    durationOptions: [4, 6, 8],
    resolutionOptions: {
      '720p': 3,
      '1080p': 5,
    },
    withAudio: true,
    audioResolutionOptions: {
      '720p': 5,
      '1080p': 8,
    },
  },
  {
    id: 'google/gemini-omni-flash',
    modelName: 'Gemini Omni Flash',
    imageToVideoId: 'google/gemini-omni-flash/image-to-video',
    durationFormat: 'number',
    baseConst: 0.125,
    durationRange: { min: 3, max: 10 },
    resolutionOptions: {
      '720p': 1,
    },
    withAudio: false,
  },
])
