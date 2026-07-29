import type { VideoModel } from '../type'
import { withVideoProvider } from '../type'

export const alibabaVideoModels: VideoModel[] = withVideoProvider('alibaba', [
  {
    id: 'alibaba/happy-horse/v1.1/text-to-video',
    imageToVideoId: 'alibaba/happy-horse/v1.1/reference-to-video',
    modelName: 'Happy Horse v1.1',
    baseConst: 0.01,
    durationFormat: 'number',
    durationRange: { min: 3, max: 15 },
    aspectRatios: [
      '16:9',
      '9:16',
      '1:1',
      '4:3',
      '3:4',
      '21:9',
      '9:21',
      '5:4',
      '4:5',
    ],
    resolutionOptions: {
      '720p': 14,
      '1080p': 18,
    },
    withAudio: false,
    hasAcceptMultipleImages: true,
  },
  {
    id: 'alibaba/happy-horse/text-to-video',
    imageToVideoId: 'alibaba/happy-horse/reference-to-video',
    extendVideoId: 'alibaba/happy-horse/video-edit',
    modelName: 'Happy Horse',
    baseConst: 0.01,
    durationFormat: 'number',
    durationRange: { min: 3, max: 15 },
    aspectRatios: ['16:9', '9:16', '1:1', '4:3', '3:4'],
    resolutionOptions: {
      '720p': 14,
      '1080p': 28,
    },
    withAudio: false,
    hasAcceptMultipleImages: true,
  },
  {
    id: 'fal-ai/wan/v2.7/text-to-video',
    imageToVideoId: 'fal-ai/wan/v2.7/image-to-video',
    videoEditId: 'fal-ai/wan/v2.7/edit-video',
    modelName: 'Wan v2.7',
    baseConst: 0.1,
    durationFormat: 'number',
    durationRange: { min: 3, max: 15 },
    aspectRatios: ['16:9', '9:16', '1:1', '4:3', '3:4'],
    resolutionOptions: {
      '720p': 1,
      '1080p': 1.5,
    },
    withAudio: false,
    hasAcceptMultipleImages: false,
  },
])
