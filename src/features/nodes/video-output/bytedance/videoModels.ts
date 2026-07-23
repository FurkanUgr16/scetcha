import type { VideoModel } from '../type'
import { withVideoProvider } from '../type'

export const bytedanceVideoModels: VideoModel[] = withVideoProvider(
  'bytedance',
  [
    {
      id: 'bytedance/seedance-2.0/text-to-video',
      modelName: 'Seedance 2.0',
      modelType: 'textToVideo',
      baseConst: 0.01,
      durationRange: { min: 4, max: 15 },
      resolutionOptions: {
        '720p': 30.34,
        '1080p': 68.2,
      },
      withAudio: true,
      audioResolutionOptions: {
        '720p': 30.34,
        '1080p': 68.2,
      },
    },
    {
      id: 'bytedance/seedance-2.0/image-to-video',
      modelName: 'Seedance 2.0 (Image to Video)',
      modelType: 'imageToVideo',
      baseConst: 0.01,
      durationRange: { min: 4, max: 15 },
      resolutionOptions: {
        '720p': 30.34,
        '1080p': 68.2,
      },
      withAudio: true,
      audioResolutionOptions: {
        '720p': 30.34,
        '1080p': 68.2,
      },
    },
    {
      id: 'bytedance/seedance-2.0/fast/text-to-video',
      modelName: 'Seedance 2.0 (Fast)(Text to Video)',
      modelType: 'textToVideo',
      baseConst: 0.01,
      durationRange: { min: 4, max: 15 },
      resolutionOptions: {
        '720p': 24.19,
      },
      withAudio: true,
      audioResolutionOptions: {
        '720p': 24.19,
      },
    },
    {
      id: 'bytedance/seedance-2.0/fast/image-to-video',
      modelName: 'Seedance 2.0 (Fast)(Image to Video)',
      modelType: 'imageToVideo',
      baseConst: 0.01,
      durationRange: { min: 4, max: 15 },
      resolutionOptions: {
        '720p': 24.19,
      },
      withAudio: true,
      audioResolutionOptions: {
        '720p': 24.19,
      },
    },
    {
      id: 'bytedance/seedance-2.0/mini/text-to-video',
      modelName: 'Seedance 2.0 (Mini)(Text to Video)',
      modelType: 'textToVideo',
      baseConst: 0.01,
      durationRange: { min: 4, max: 15 },
      resolutionOptions: {
        '720p': 7.21,
      },
      withAudio: true,
      audioResolutionOptions: {
        '720p': 7.21,
      },
    },
    {
      id: 'bytedance/seedance-2.0/mini/image-to-video',
      modelName: 'Seedance 2.0 (Mini)(Image to Video)',
      modelType: 'imageToVideo',
      baseConst: 0.01,
      durationRange: { min: 4, max: 15 },
      resolutionOptions: {
        '720p': 7.21,
      },
      withAudio: true,
      audioResolutionOptions: {
        '720p': 7.21,
      },
    },
  ],
)
