import type { VideoModel } from '../type'
import { withVideoProvider } from '../type'

export const googleVideoModels: VideoModel[] = withVideoProvider('google', [
  {
    id: 'fal-ai/veo3.1',
    modelName: 'Veo 3.1 (Text to Video)',
    modelType: 'textToVideo',
    baseConst: 0.2,
    durationOptions: [4, 6, 8],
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
    id: 'fal-ai/veo3.1/image-to-video',
    modelName: 'Veo 3.1 (Image to Video)',
    modelType: 'imageToVideo',
    baseConst: 0.2,
    durationOptions: [4, 6, 8],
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
    id: 'fal-ai/veo3.1/first-last-frame-to-video',
    modelName: 'Veo 3.1 (First/Last Frame to Video)',
    modelType: 'firstLastFrameToVideo',
    baseConst: 0.2,
    durationOptions: [4, 6, 8],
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
    id: 'fal-ai/veo3.1/extend-video',
    modelName: 'Veo 3.1 (Extend Video)',
    modelType: 'extendVideo',
    baseConst: 0.2,
    durationRange: { min: 7, max: 30 },
    resolutionOptions: {
      '720p': 1,
    },
    withAudio: true,
    audioResolutionOptions: {
      '720p': 2,
    },
  },
  {
    id: 'fal-ai/veo3.1/fast',
    modelName: 'Veo 3.1 (Fast)',
    modelType: 'textToVideo',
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
    id: 'fal-ai/veo3.1/fast/image-to-video',
    modelName: 'Veo 3.1 (Fast) (Image to Video)',
    modelType: 'imageToVideo',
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
    id: 'fal-ai/veo3.1/fast/first-last-frame-to-video',
    modelName: 'Veo 3.1 (Fast) (First/Last Frame to Video)',
    modelType: 'firstLastFrameToVideo',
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
    id: 'fal-ai/veo3.1/fast/extend-video',
    modelName: 'Veo 3.1 (Fast) (Extend Video)',
    modelType: 'extendVideo',
    baseConst: 0.1,
    durationRange: { min: 7, max: 30 },
    resolutionOptions: {
      '720p': 1,
    },
    withAudio: true,
    audioResolutionOptions: {
      '720p': 1.5,
    },
  },
  {
    id: 'fal-ai/veo3.1/lite',
    modelName: 'Veo 3.1 (Lite) ',
    modelType: 'textToVideo',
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
    id: 'fal-ai/veo3.1/lite/image-to-video',
    modelName: 'Veo 3.1 (Lite) (Image to Video)',
    modelType: 'imageToVideo',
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
    id: 'fal-ai/veo3.1/lite/first-last-frame-to-video',
    modelName: 'Veo 3.1 (Lite) (First/Last Frame to Video)',
    modelType: 'firstLastFrameToVideo',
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
    modelType: 'textToVideo',
    baseConst: 0.125,
    durationRange: { min: 3, max: 10 },
    resolutionOptions: {
      '720p': 1,
    },
    withAudio: false,
  },
  {
    id: 'google/gemini-omni-flash/image-to-video',
    modelName: 'Gemini Omni Flash (Image to Video)',
    modelType: 'imageToVideo',
    baseConst: 0.13,
    durationRange: { min: 3, max: 10 },
    resolutionOptions: {
      '720p': 1,
    },
    withAudio: false,
  },
  // {
  //   id: 'google/gemini-omni-flash/edit',
  //   modelName: 'Gemini Omni Flash (Video Edit)',
  //   modelType: 'videoEdit',
  //   baseConst: 0.13,
  //   resolutionOptions: {
  //     '720p': 1,
  //   },
  //   withAudio: false,
  // },
])
