type ImageModelProvider =
  'google' | 'openai' | 'black-forest-labs' | 'bytedance' | 'grok'
type VideoModelProvider = 'google' | 'bytedance' | 'kwaivgi'

type Provider = ImageModelProvider | VideoModelProvider
type ModelId = `${string}/${string}`

type AspectRatio = `${number}:${number}` | `${number}x${number}`

type ImageResolution =
  '1K' | '2K' | '4K' | '768sq' | '1k' | '1.5k' | '2k' | '4k'
type VideoResolution = '480p' | '720p' | '1080p' | '4k'
type Resolution = ImageResolution | VideoResolution
type Quality = 'low' | 'medium' | 'high' | 'xhigh' | 'max' | 'auto'

type Duration = { values: number[] } | { min: number; max: number }
type ImageInput = 'string[]' | 'string'

type Pricing = {
  base: number
  unit: 'image' | 'second'
  multipliers?: {
    options?: {
      resoltion?: Resolution
      quality?: Quality
      duration?: Duration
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
    imageInput?: ImageInput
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
  {
    id: 'google/nano-banana-2.1',
    label: 'Nano Banana 2.1',
    modelType: 'image',
    modelProvider: 'google',
    input: {
      imageInput: 'string[]',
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
      imageInput: 'string[]',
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
      imageInput: 'string[]',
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
      imageInput: 'string[]',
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
      imageInput: 'string[]',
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
      imageInput: 'string[]',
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
      imageInput: 'string[]',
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
      imageInput: 'string[]',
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
      imageInput: 'string[]',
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
  // TODO: add bytedance and grok image models
] as const satisfies readonly ImageModelDefiniton[]

// TODO: add video models
export const supportedVideoModels =
  [] as const satisfies readonly VideoModelDefinition[]

export const supportedModels = [
  ...supportedImageModels,
  ...supportedVideoModels,
] as const satisfies readonly ModelDefinition[]

type SupportedModel = (typeof supportedModels)[number]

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

type ModelIdByProvider<P extends Provider> = Extract<
  SupportedModel,
  { modelProvider: P }
>['id']

export const DEFAULT_MODEL_PER_PROVIDER: {
  [P in Provider]?: ModelIdByProvider<P>
} = {
  google: 'google/nano-banana-2.1',
  openai: 'openai/gpt-image-2.5-flare',
  'black-forest-labs': 'black-forest-labs/flux-3-image',
}
