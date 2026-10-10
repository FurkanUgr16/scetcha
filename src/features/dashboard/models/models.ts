type ImageModelProvider =
  'google' | 'openai' | 'black-forest-labs' | 'bytedance' | 'grok'
type VideoModelProvider = 'google'

type Provider = ImageModelProvider | VideoModelProvider
type ModelId = `${string}/${string}`

type AspectRatio = `${number}:${number}` | `${number}x${number}`

type ImageResolution =
  '1K' | '2K' | '4K' | '768sq' | '1k' | '1.5k' | '2k' | '3k' | '4k'
type VideoResolution = '360p' | '480p' | '720p' | '1080p' | '4k'
type Resolution = ImageResolution | VideoResolution
type Quality = 'low' | 'medium' | 'high' | 'xhigh' | 'max' | 'auto'

type Duration = { values: number[] } | { min: number; max: number }

type Pricing = {
  base: number
  unit: 'image' | 'second'
  multipliers?: {
    options?: {
      resoltion?: Resolution
      quality?: Quality
      duration?: Duration
      hasAudio?: boolean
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
  //google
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
  //black forest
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
      resolution: ['2k', '3k'],
      aspectRatio: ['1:1', '4:3', '3:4', '16:9', '9:16', '3:2', '2:3', '21:9'],
    },
    pricing: {
      base: 0.035,
      unit: 'image',
    },
  },
  //grok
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
  // TODO: add more video model
] as const satisfies readonly VideoModelDefinition[]

export const supportedModels = [
  ...supportedImageModels,
  ...supportedVideoModels,
] as const satisfies readonly ModelDefinition[]

type SupportedModel = (typeof supportedModels)[number]

type SupportedImageModel = (typeof supportedImageModels)[number]
type SupportedVideoModel = (typeof supportedVideoModels)[number]

export type SupportedModelId = SupportedModel['id']

export type SupportedModelInput = SupportedModel['input'] & {
  prompt: string
}

export function filteredModelByProvider<P extends Provider>(provider: P) {
  return supportedModels.filter(
    (model): model is Extract<SupportedModel, { modelProvider: P }> =>
      model.modelProvider === provider,
  )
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
}

type VideoModelIdByProvider<P extends VideoModelProvider> = Extract<
  SupportedVideoModel,
  { modelProvider: P }
>['id']

export const DEFAULT_VIDEO_MODEL_PER_PROVIDER: {
  [P in VideoModelProvider]: VideoModelIdByProvider<P>
} = {
  google: 'google/veo-3.1',
}
