type ImageModelProvider =
  'google' | 'openai' | 'black-forest-labs' | 'bytedance' | 'grok'
type VideoModelProvider =
  'google' | 'alibaba' | 'kwaivgi' | 'grok' | 'bytedance'

export type Provider = ImageModelProvider | VideoModelProvider
export type ModelId = `${string}/${string}`

type AspectRatio = `${number}:${number}` | `${number}x${number}`

type ImageResolution =
  '1K' | '2K' | '3K' | '4K' | '768sq' | '1k' | '1.5k' | '2k' | '3k' | '4k'
type VideoResolution = '360p' | '480p' | '720p' | '1080p' | '4k'
type Mode = 'standard' | 'pro' | '4k' | 'std'
type Resolution = ImageResolution | VideoResolution
type Quality = 'low' | 'medium' | 'high' | 'xhigh' | 'max' | 'auto'

/** A model's declared lengths: the ones it takes, or the range it runs in. */
export type Duration = { values: number[] } | { min: number; max: number }

type Pricing = {
  base: number
  unit: 'image' | 'second'
  multipliers?: {
    options?: {
      resoltion?: Resolution
      quality?: Quality
      duration?: Duration
      hasAudio?: boolean
      mode?: Mode
      isVideoInput?: boolean
    }
    price?: number
  }[]
}

type BaseModelDefinition = {
  modelProvider: Provider
  id: ModelId
  label: string
  input: {
    aspectRatio?: readonly AspectRatio[]
    resolution?: readonly Resolution[]
    quality?: readonly Quality[]
    duration?: Duration
    mode?: Mode[]
    hasAudio?: boolean
    isVideoInput?: boolean
  }
  pricing: Pricing
}

type ImageModelDefiniton = BaseModelDefinition & {
  modelType: 'image'
}

type VideoModelDefinition = BaseModelDefinition & {
  modelType: 'video'
}

type ModelDefinition = ImageModelDefiniton | VideoModelDefinition

export const supportedImageModels = [
  // google
  {
    id: 'google/nano-banana-2.1',
    label: 'Nano Banana 2.1',
    modelType: 'image',
    modelProvider: 'google',
    input: {
      aspectRatio: [
        '1:1',
        '1:4',
        '1:8',
        '2:3',
        '3:2',
        '3:4',
        '4:1',
        '4:3',
        '4:5',
        '5:4',
        '8:1',
        '9:16',
        '16:9',
        '21:9',
      ],
      resolution: ['1K', '2K', '4K'],
    },
    pricing: {
      base: 1,
      unit: 'image',
      multipliers: [
        { options: { resoltion: '1K' }, price: 0.0336 },
        { options: { resoltion: '2K' }, price: 0.0504 },
        { options: { resoltion: '4K' }, price: 0.1134 },
      ],
    },
  },
  {
    id: 'google/nano-banana-2',
    label: 'Nano Banana 2',
    modelType: 'image',
    modelProvider: 'google',
    input: {
      aspectRatio: [
        '1:1',
        '1:4',
        '1:8',
        '2:3',
        '3:2',
        '3:4',
        '4:1',
        '4:3',
        '4:5',
        '5:4',
        '8:1',
        '9:16',
        '16:9',
        '21:9',
      ],
      resolution: ['1K', '2K', '4K'],
    },
    pricing: {
      base: 1,
      unit: 'image',
      multipliers: [
        { options: { resoltion: '1K' }, price: 0.067 },
        { options: { resoltion: '2K' }, price: 0.101 },
        { options: { resoltion: '4K' }, price: 0.151 },
      ],
    },
  },
  {
    id: 'google/nano-banana-2-lite',
    label: 'Nano Banana 2 Lite',
    modelType: 'image',
    modelProvider: 'google',
    input: {
      aspectRatio: [
        '1:1',
        '1:4',
        '1:8',
        '2:3',
        '3:2',
        '3:4',
        '4:1',
        '4:3',
        '4:5',
        '5:4',
        '8:1',
        '9:16',
        '16:9',
      ],
    },
    pricing: {
      base: 0.034,
      unit: 'image',
    },
  },
  {
    id: 'google/nano-banana-pro',
    label: 'Nano Banana Pro',
    modelProvider: 'google',
    modelType: 'image',
    input: {
      resolution: ['1K', '2K', '4K'],

      aspectRatio: [
        '1:1',
        '2:3',
        '3:2',
        '3:4',
        '4:3',
        '4:5',
        '5:4',
        '9:16',
        '16:9',
        '21:9',
      ],
    },
    pricing: {
      base: 1,
      unit: 'image',
      multipliers: [
        { options: { resoltion: '1K' }, price: 0.15 },
        { options: { resoltion: '2K' }, price: 0.15 },
        { options: { resoltion: '4K' }, price: 0.3 },
      ],
    },
  },
  {
    id: 'google/nano-banana',
    label: 'Nano Banana',
    modelProvider: 'google',
    modelType: 'image',
    input: {
      aspectRatio: [
        '1:1',
        '2:3',
        '3:2',
        '3:4',
        '4:3',
        '4:5',
        '5:4',
        '9:16',
        '16:9',
        '21:9',
      ],
    },
    pricing: {
      base: 0.039,
      unit: 'image',
    },
  },
  // openai
  {
    id: 'openai/gpt-image-2.5-flare',
    label: 'Gpt Image 2.5 Flare',
    modelProvider: 'openai',
    modelType: 'image',
    input: {
      quality: ['low', 'medium', 'high', 'xhigh', 'max', 'auto'],
      aspectRatio: [
        '1:1',
        '3:2',
        '2:3',
        '4:3',
        '3:4',
        '16:9',
        '9:16',
        '1024x1024',
        '1536x1024',
        '1024x1536',
        '1536x1152',
        '1152x1536',
        '2048x2048',
        '2048x1152',
        '1152x2048',
        '3840x2160',
        '2160x3840',
      ],
    },
    pricing: {
      base: 1,
      unit: 'image',
      multipliers: [
        { options: { quality: 'auto' }, price: 0.25 },
        { options: { quality: 'low' }, price: 0.012 },
        { options: { quality: 'medium' }, price: 0.047 },
        { options: { quality: 'high' }, price: 0.128 },
        { options: { quality: 'xhigh' }, price: 0.25 },
        { options: { quality: 'max' }, price: 0.5 },
      ],
    },
  },
  {
    id: 'openai/gpt-image-2.5-sunburst',
    label: 'Gpt Image 2.5 Sunburst',
    modelProvider: 'openai',
    modelType: 'image',
    input: {
      quality: ['low', 'medium', 'high', 'xhigh', 'max', 'auto'],
      aspectRatio: [
        '1:1',
        '3:2',
        '2:3',
        '4:3',
        '3:4',
        '16:9',
        '9:16',
        '1024x1024',
        '1536x1024',
        '1024x1536',
        '1536x1152',
        '1152x1536',
        '2048x2048',
        '2048x1152',
        '1152x2048',
        '3840x2160',
        '2160x3840',
      ],
    },
    pricing: {
      base: 1,
      unit: 'image',
      multipliers: [
        { options: { quality: 'auto' }, price: 0.25 },
        { options: { quality: 'low' }, price: 0.012 },
        { options: { quality: 'medium' }, price: 0.047 },
        { options: { quality: 'high' }, price: 0.128 },
        { options: { quality: 'xhigh' }, price: 0.25 },
        { options: { quality: 'max' }, price: 0.5 },
      ],
    },
  },
  {
    id: 'openai/gpt-image-2',
    label: 'Gpt Image 2',
    modelProvider: 'openai',
    modelType: 'image',
    input: {
      quality: ['low', 'medium', 'high', 'auto'],
      aspectRatio: [
        '1:1',
        '3:2',
        '2:3',
        '4:3',
        '3:4',
        '16:9',
        '9:16',
        '1024x1024',
        '1536x1024',
        '1024x1536',
        '1536x1152',
        '1152x1536',
        '2048x2048',
        '2048x1152',
        '1152x2048',
        '3840x2160',
        '2160x3840',
      ],
    },
    pricing: {
      base: 1,
      unit: 'image',
      multipliers: [
        { options: { quality: 'auto' }, price: 0.128 },
        { options: { quality: 'low' }, price: 0.012 },
        { options: { quality: 'medium' }, price: 0.047 },
        { options: { quality: 'high' }, price: 0.128 },
      ],
    },
  },
  // black forest
  {
    id: 'black-forest-labs/flux-3-image',
    label: 'Flux 3 Image',
    modelProvider: 'black-forest-labs',
    modelType: 'image',
    input: {
      resolution: ['768sq', '1k', '1.5k', '2k', '4k'],
      aspectRatio: [
        '21:9',
        '2:1',
        '16:9',
        '3:2',
        '7:5',
        '4:3',
        '5:4',
        '1:1',
        '4:5',
        '3:4',
        '5:7',
        '2:3',
        '9:16',
        '1:2',
        '9:21',
      ],
    },
    pricing: {
      base: 1,
      unit: 'image',
      multipliers: [
        { options: { resoltion: '768sq' }, price: 0.0205 },
        { options: { resoltion: '1k' }, price: 0.024 },
        { options: { resoltion: '1.5k' }, price: 0.035 },
        { options: { resoltion: '2k' }, price: 0.05 },
        { options: { resoltion: '4k' }, price: 0.3035 },
      ],
    },
  },
  // bytedance
  {
    id: 'bytedance/seedream-5-lite',
    label: 'Seedream 5 Lite',
    modelType: 'image',
    modelProvider: 'bytedance',
    input: {
      // Spelled as the model's own `size` enum spells it, so a run sends it unchanged.
      resolution: ['2K', '3K'],
      aspectRatio: ['1:1', '4:3', '3:4', '16:9', '9:16', '3:2', '2:3', '21:9'],
    },
    pricing: {
      base: 0.035,
      unit: 'image',
    },
  },
  // grok
  {
    id: 'xai/grok-imagine-image-2',
    label: 'Grok Imagine Image 2',
    modelProvider: 'grok',
    modelType: 'image',
    input: {
      quality: ['low', 'medium'],
      resolution: ['1k', '2k'],
      aspectRatio: [
        '1:1',
        '16:9',
        '9:16',
        '4:3',
        '3:4',
        '3:2',
        '2:3',
        '2:1',
        '1:2',
        '19.5:9',
        '9:19.5',
        '20:9',
        '9:20',
      ],
    },
    pricing: {
      base: 0.04,
      unit: 'image',
    },
  },
  {
    id: 'xai/grok-imagine-image',
    label: 'Grok Imagine Image',
    modelProvider: 'grok',
    modelType: 'image',
    input: {
      quality: ['low', 'medium'],
      resolution: ['1k', '2k'],
      aspectRatio: [
        '1:1',
        '16:9',
        '9:16',
        '4:3',
        '3:4',
        '3:2',
        '2:3',
        '2:1',
        '1:2',
        '19.5:9',
        '9:19.5',
        '20:9',
        '9:20',
      ],
    },
    pricing: {
      base: 0.02,
      unit: 'image',
    },
  },
] as const satisfies readonly ImageModelDefiniton[]

// TODO: add video models
export const supportedVideoModels = [
  // google
  {
    id: 'google/veo-3.1',
    label: 'Veo 3.1',
    modelProvider: 'google',
    modelType: 'video',
    input: {
      aspectRatio: ['16:9', '9:16'],
      duration: { values: [4, 6, 8] },
      resolution: ['720p', '1080p'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        { options: { hasAudio: true }, price: 0.4 },
        { options: { hasAudio: false }, price: 0.2 },
      ],
    },
  },
  {
    id: 'google/veo-3.1-fast',
    label: 'Veo 3.1 Fast',
    modelProvider: 'google',
    modelType: 'video',
    input: {
      aspectRatio: ['16:9', '9:16'],
      duration: { values: [4, 6, 8] },
      resolution: ['720p', '1080p'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        { options: { hasAudio: true }, price: 0.15 },
        { options: { hasAudio: false }, price: 0.1 },
      ],
    },
  },
  {
    id: 'google/gemini-omni-1.1',
    label: 'Gemini Omni 1.1',
    modelProvider: 'google',
    modelType: 'video',
    input: {
      resolution: ['360p', '720p', '1080p', '4k'],
      aspectRatio: ['16:9', '9:16'],
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        { options: { resoltion: '360p' }, price: 0.05 },
        { options: { resoltion: '720p' }, price: 0.15 },
        { options: { resoltion: '1080p' }, price: 0.23 },
        { options: { resoltion: '4k' }, price: 0.45 },
      ],
    },
  },
  // alibaba
  {
    id: 'alibaba/wan-3-prime',
    label: 'Wan 3 Prime',
    modelProvider: 'alibaba',
    modelType: 'video',
    input: {
      aspectRatio: ['16:9', '9:16', '1:1', '4:3', '3:4'],
      duration: { min: 2, max: 30 },
      resolution: ['480p', '720p', '1080p'],
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        { options: { resoltion: '480p' }, price: 0.068 },
        { options: { resoltion: '480p' }, price: 0.14 },
        { options: { resoltion: '480p' }, price: 0.28 },
      ],
    },
  },
  {
    id: 'alibaba/wan-3',
    label: 'Wan 3',
    modelProvider: 'alibaba',
    modelType: 'video',
    input: {
      aspectRatio: ['16:9', '9:16', '1:1', '4:3', '3:4'],
      duration: { min: 2, max: 30 },
      resolution: ['480p', '720p', '1080p'],
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        { options: { resoltion: '480p' }, price: 0.025 },
        { options: { resoltion: '480p' }, price: 0.05 },
        { options: { resoltion: '480p' }, price: 0.1 },
      ],
    },
  },
  {
    id: 'alibaba/happyhorse-1.1',
    label: 'Happy Horse 1.1',
    modelProvider: 'alibaba',
    modelType: 'video',
    input: {
      duration: { values: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
      resolution: ['720p', '1080p'],
      aspectRatio: ['16:9', '9:16', '1:1', '4:3', '3:4'],
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        { options: { resoltion: '720p' }, price: 0.14 },
        { options: { resoltion: '1080p' }, price: 0.18 },
      ],
    },
  },

  // kwaivgi
  {
    id: 'kwaivgi/kling-v3-video',
    label: 'Kling V3 Video',
    modelProvider: 'kwaivgi',
    modelType: 'video',
    input: {
      mode: ['standard', 'pro', '4k'],
      duration: { min: 3, max: 15 },
      aspectRatio: ['16:9', '9:16', '1:1'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        {
          options: { mode: 'standard', hasAudio: false },
          price: 0.168,
        },
        {
          options: { mode: 'standard', hasAudio: true },
          price: 0.252,
        },
        {
          options: { mode: 'pro', hasAudio: false },
          price: 0.224,
        },
        {
          options: { mode: 'pro', hasAudio: true },
          price: 0.336,
        },
        {
          options: { mode: '4k' },
          price: 0.42,
        },
      ],
    },
  },
  {
    id: 'kwaivgi/kling-v3-omni-video',
    label: 'Kling V3 Omni Video',
    modelProvider: 'kwaivgi',
    modelType: 'video',
    input: {
      mode: ['standard', 'pro', '4k'],
      duration: { min: 3, max: 15 },
      aspectRatio: ['16:9', '9:16', '1:1'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        {
          options: { mode: 'standard', hasAudio: false },
          price: 0.168,
        },
        {
          options: { mode: 'standard', hasAudio: true },
          price: 0.224,
        },
        {
          options: { mode: 'pro', hasAudio: false },
          price: 0.224,
        },
        {
          options: { mode: 'pro', hasAudio: true },
          price: 0.28,
        },
        {
          options: { mode: '4k' },
          price: 0.42,
        },
      ],
    },
  },
  {
    id: 'kwaivgi/kling-o1',
    label: 'Kling O1',
    modelProvider: 'kwaivgi',
    modelType: 'video',
    input: {
      mode: ['std', 'pro'],
      duration: { values: [3, 4, 5, 6, 7, 8, 9, 10] },
      aspectRatio: ['16:9', '9:16', '1:1'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        {
          options: { mode: 'std', isVideoInput: false },
          price: 0.084,
        },
        {
          options: { mode: 'std', isVideoInput: true },
          price: 0.126,
        },
        {
          options: { mode: 'pro', isVideoInput: false },
          price: 0.112,
        },
        {
          options: { mode: 'pro', isVideoInput: true },
          price: 0.168,
        },
      ],
    },
  },
  {
    id: 'kwaivgi/kling-v2.6',
    label: 'Kling V2.6 Pro',
    modelProvider: 'kwaivgi',
    modelType: 'video',
    input: {
      duration: { values: [5, 10] },
      aspectRatio: ['16:9', '9:16', '1:1'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        { options: { hasAudio: false }, price: 0.07 },
        { options: { hasAudio: true }, price: 0.14 },
      ],
    },
  },

  // grok
  {
    id: 'xai/grok-imagine-video-1.5',
    label: 'Grok Imagine Video 1.5',
    modelProvider: 'grok',
    modelType: 'video',
    input: {
      duration: { min: 1, max: 15 },
      aspectRatio: ['16:9', '4:3', '1:1', '9:16', '3:4', '3:2', '2:3'],
      resolution: ['720p', '480p'],
    },
    pricing: {
      base: 0.08,
      unit: 'second',
    },
  },
  {
    id: 'xai/grok-imagine-r2v',
    label: 'Grok Imagine R2V',
    modelProvider: 'grok',
    modelType: 'video',
    input: {
      duration: { min: 1, max: 10 },
      aspectRatio: ['16:9', '4:3', '1:1', '9:16', '3:4', '3:2', '2:3'],
      resolution: ['720p', '480p'],
    },
    pricing: {
      base: 0.05,
      unit: 'second',
    },
  },
  {
    id: 'xai/grok-imagine-video-extension',
    label: 'Grok Imagine Video Extension',
    modelProvider: 'grok',
    modelType: 'video',
    input: {
      duration: { min: 2, max: 10 },
    },
    pricing: {
      base: 0.05,
      unit: 'second',
    },
  },
  {
    id: 'xai/grok-imagine-video',
    label: 'Grok Imagine Video',
    modelProvider: 'grok',
    modelType: 'video',
    input: {
      duration: { min: 1, max: 15 },
      aspectRatio: ['16:9', '4:3', '1:1', '9:16', '3:4', '3:2', '2:3'],
      resolution: ['720p', '480p'],
    },
    pricing: {
      base: 0.05,
      unit: 'second',
    },
  },

  // bytedance
  {
    id: 'bytedance/seedance-2.5',
    label: 'Seedance 2.5',
    modelProvider: 'bytedance',
    modelType: 'video',
    input: {
      duration: { min: 1, max: 30 },
      resolution: ['480p', '720p'],
      aspectRatio: ['16:9', '4:3', '1:1', '3:4', '9:16', '21:9'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        {
          options: { resoltion: '480p', isVideoInput: false },
          price: 0.1028,
        },
        {
          options: { resoltion: '480p', isVideoInput: true },
          price: 0.4304,
        },
        {
          options: { resoltion: '720p', isVideoInput: false },
          price: 0.2312,
        },
        {
          options: { resoltion: '720p', isVideoInput: true },
          price: 0.9676,
        },
      ],
    },
  },
  {
    id: 'bytedance/seedance-2.0',
    label: 'Seedance 2.0',
    modelProvider: 'bytedance',
    modelType: 'video',
    input: {
      duration: { min: 1, max: 15 },
      resolution: ['480p', '720p', '1080p', '4k'],
      aspectRatio: ['16:9', '4:3', '1:1', '3:4', '9:16', '21:9', '9:21'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        {
          options: { resoltion: '480p', isVideoInput: false },
          price: 0.08,
        },
        {
          options: { resoltion: '480p', isVideoInput: true },
          price: 0.1,
        },
        {
          options: { resoltion: '720p', isVideoInput: false },
          price: 0.18,
        },
        {
          options: { resoltion: '720p', isVideoInput: true },
          price: 0.22,
        },
        {
          options: { resoltion: '1080p', isVideoInput: false },
          price: 0.45,
        },
        {
          options: { resoltion: '1080p', isVideoInput: true },
          price: 0.55,
        },
        {
          options: { resoltion: '4k', isVideoInput: false },
          price: 1,
        },
        {
          options: { resoltion: '4k', isVideoInput: true },
          price: 1.25,
        },
      ],
    },
  },
  {
    id: 'bytedance/seedance-2.0-fast',
    label: 'Seedance 2.0 Fast',
    modelProvider: 'bytedance',
    modelType: 'video',
    input: {
      duration: { min: 1, max: 15 },
      resolution: ['480p', '720p'],
      aspectRatio: ['16:9', '4:3', '1:1', '3:4', '9:16', '21:9', '9:21'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        {
          options: { resoltion: '480p', isVideoInput: false },
          price: 0.07,
        },
        {
          options: { resoltion: '480p', isVideoInput: true },
          price: 0.08,
        },
        {
          options: { resoltion: '720p', isVideoInput: false },
          price: 0.15,
        },
        {
          options: { resoltion: '720p', isVideoInput: true },
          price: 0.17,
        },
      ],
    },
  },
  {
    id: 'bytedance/seedance-2.0-fast',
    label: 'Seedance 2.0 Fast',
    modelProvider: 'bytedance',
    modelType: 'video',
    input: {
      duration: { min: 1, max: 15 },
      resolution: ['480p', '720p'],
      aspectRatio: ['16:9', '4:3', '1:1', '3:4', '9:16', '21:9', '9:21'],
      hasAudio: true,
    },
    pricing: {
      base: 1,
      unit: 'second',
      multipliers: [
        {
          options: { resoltion: '480p', isVideoInput: false },
          price: 0.04,
        },
        {
          options: { resoltion: '480p', isVideoInput: true },
          price: 0.05,
        },
        {
          options: { resoltion: '720p', isVideoInput: false },
          price: 0.09,
        },
        {
          options: { resoltion: '720p', isVideoInput: true },
          price: 0.11,
        },
      ],
    },
  },

  // TODO: add more video model
] as const satisfies readonly VideoModelDefinition[]

export const supportedModels = [
  ...supportedImageModels,
  ...supportedVideoModels,
] as const satisfies readonly ModelDefinition[]

type SupportedImageModel = (typeof supportedImageModels)[number]
type SupportedVideoModel = (typeof supportedVideoModels)[number]

type SupportedModel = SupportedImageModel | SupportedVideoModel

type SupportedImageModelId = SupportedImageModel['id']
type SupportedVideoModelId = SupportedVideoModel['id']

export type SupportedModelId = SupportedImageModelId | SupportedVideoModelId

/**
 * What one model declares in its `input`: the option *sets* it accepts. Note this
 * is the menu, not the choice — the choice is `SupportedModelInput`.
 */
export type ModelOptions = BaseModelDefinition['input']

/**
 * One chosen value for an option set: a member of a list of options, seconds for a
 * duration (whether it was declared as a list or a range), a flag for a flag.
 */
type Chosen<TOption> =
  NonNullable<TOption> extends readonly (infer U)[]
    ? U
    : NonNullable<TOption> extends Duration
      ? number
      : NonNullable<TOption>

/**
 * The inputs of one generation, in the flat shape a model is called with: one
 * chosen value per option set, not the option list itself.
 *
 * Every key optional, for two reasons: a node is persisted while the user is still
 * filling it in, and a model only ever gets the keys it declares (see
 * `modelInputs`). `additionalInput` is the reference image(s) — Neon Object Storage
 * keys, resolved to presigned URLs at run time like `NodeData.output`.
 */
export type SupportedModelInput = {
  [K in keyof ModelOptions]?: Chosen<ModelOptions[K]>
} & {
  prompt?: string
  additionalInput?: string | string[]
}

export function filteredModelByProvider<P extends Provider>(provider: P) {
  return supportedModels.filter(
    (model): model is Extract<SupportedModel, { modelProvider: P }> =>
      model.modelProvider === provider,
  )
}

/**
 * The models one node offers, in the order declared above. A node is one
 * (output, provider) pair — `nodes/nodeRegistry`'s `type` is exactly
 * `${output}-${provider}` — so both halves of the filter come from that pair.
 */
export function modelsFor<
  TOutput extends 'image' | 'video',
  TProvider extends Provider,
>(output: TOutput, provider: TProvider) {
  return supportedModels.filter(
    (
      model,
    ): model is Extract<
      SupportedModel,
      { modelType: TOutput; modelProvider: TProvider }
    > => model.modelType === output && model.modelProvider === provider,
  )
}

/**
 * The inputs a node runs with: every option set the given model declares, filled
 * with what the user picked where they picked one and with the model's own first
 * option where they did not.
 *
 * A stored value the model does not offer is dropped rather than passed on: a node
 * keeps the settings of whichever model it held before this one, and an option a
 * model never listed is not something it can be given. The editor and a run both
 * read through here, which is what keeps the two in agreement.
 */
export function modelInputs(
  model: SupportedModel,
  stored?: SupportedModelInput,
): SupportedModelInput {
  const options: ModelOptions = model.input
  const values: Record<string, unknown> = {}

  for (const [key, option] of Object.entries(options)) {
    const picked = stored?.[key as keyof SupportedModelInput]

    values[key] =
      key === 'duration'
        ? durationOf(option as Duration, picked)
        : typeof option === 'boolean'
          ? typeof picked === 'boolean'
            ? picked
            : option
          : // Every other option set is a list of values to pick one from.
            (option as readonly unknown[]).includes(picked)
            ? picked
            : (option as readonly unknown[])[0]
  }

  return {
    ...values,
    prompt: stored?.prompt,
    additionalInput: stored?.additionalInput,
  }
}

/**
 * The seconds for a duration option set: the picked value when the model lists it
 * (or when it is inside the range it declares), else the low end of the set.
 */
function durationOf(duration: Duration, picked: unknown): number {
  if ('values' in duration) {
    const { values } = duration
    return values.includes(picked as number) ? (picked as number) : values[0]
  }

  const seconds = typeof picked === 'number' ? picked : duration.min
  return Math.min(Math.max(seconds, duration.min), duration.max)
}

type ImageModelIdByProvider<P extends ImageModelProvider> = Extract<
  SupportedImageModel,
  { modelProvider: P }
>['id']

export const DEFAULT_IMAGE_MODEL_PER_PROVIDER: {
  [P in ImageModelProvider]: ImageModelIdByProvider<P>
} = {
  google: 'google/nano-banana-2.1',
  openai: 'openai/gpt-image-2.5-flare',
  'black-forest-labs': 'black-forest-labs/flux-3-image',
  bytedance: 'bytedance/seedream-5-lite',
  grok: 'xai/grok-imagine-image-2',
} as const satisfies Record<string, SupportedImageModelId>

type VideoModelIdByProvider<P extends VideoModelProvider> = Extract<
  SupportedVideoModel,
  { modelProvider: P }
>['id']

export const DEFAULT_VIDEO_MODEL_PER_PROVIDER: {
  [P in VideoModelProvider]: VideoModelIdByProvider<P>
} = {
  google: 'google/veo-3.1',
  alibaba: 'alibaba/wan-3',
  kwaivgi: 'kwaivgi/kling-v3-video',
  grok: 'xai/grok-imagine-video-1.5',
  bytedance: 'bytedance/seedance-2.5',
} as const satisfies Record<string, SupportedVideoModelId>

export const defaults = <T extends SupportedModelId>(modelId: T) => ({
  modelId,
})
