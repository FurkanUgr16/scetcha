import type { VideoModel } from '../type'
import { withVideoProvider } from '../type'

export const bytedanceVideoModels: VideoModel[] = withVideoProvider(
  'bytedance',
  [
    {
      id: 'bytedance/seedance-2.0/text-to-video',
      modelName: 'Seedance 2.0',
      imageToVideoId: 'bytedance/seedance-2.0/reference-to-video',
      baseConst: 0.01,
      durationRange: { min: 4, max: 15 },
      durationFormat: 'string',
      resolutionOptions: {
        '720p': 30.34,
        '1080p': 68.2,
      },
      withAudio: true,
      audioResolutionOptions: {
        '720p': 30.34,
        '1080p': 68.2,
      },
      hasAcceptMultipleImages: true,

      aspectRatios: ['1:1', '16:9', '4:3', '3:4', '9:16', '21:9'],
    },

    {
      id: 'bytedance/seedance-2.0/fast/text-to-video',
      modelName: 'Seedance 2.0 (Fast)',
      imageToVideoId: 'bytedance/seedance-2.0/fast/reference-to-video',
      baseConst: 0.01,
      durationRange: { min: 4, max: 15 },
      durationFormat: 'string',
      resolutionOptions: {
        '720p': 24.19,
      },
      withAudio: true,
      audioResolutionOptions: {
        '720p': 24.19,
      },
      hasAcceptMultipleImages: true,
      aspectRatios: ['1:1', '16:9', '4:3', '3:4', '9:16', '21:9'],
    },

    {
      id: 'bytedance/seedance-2.0/mini/text-to-video',
      modelName: 'Seedance 2.0 (Mini)',
      imageToVideoId: 'bytedance/seedance-2.0/mini/reference-to-video',
      baseConst: 0.01,
      durationRange: { min: 4, max: 15 },
      durationFormat: 'string',
      resolutionOptions: {
        '720p': 7.21,
      },
      withAudio: true,
      audioResolutionOptions: {
        '720p': 7.21,
      },
      hasAcceptMultipleImages: true,
      aspectRatios: ['1:1', '16:9', '4:3', '3:4', '9:16', '21:9'],
    },
  ],
)
