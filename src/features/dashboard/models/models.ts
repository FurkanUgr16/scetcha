type ImageModelProvider = 'google' | 'openai'
type VideoModelProvider = 'google' | 'bytedance' | 'kwaivgi'

type Provider = ImageModelProvider | VideoModelProvider
type ModelId = `${string}/${string}`

type AspectRatio =
  | `${number}:${number}`
  | `${number}x${number}`
  | 'auto'
  | 'adaptive'
  | 'match_input_image'

type ImageResolution = '1K' | '2K' | '4K' | '1k' | '2k'
type VideoResolutiın = '480p' | '720p' | '1080p' | '4k'
type Resoluiton = ImageResolution | VideoResolutiın
type Quality = 'low' | 'medium' | 'high' | 'xhigh' | 'max' | 'auto'

type Duration = { values: number[] } | { min: number; max: number }
type ImageInput = string[] | string

type Pricing = {
  base: number
  unit: 'image' | 'second'
  multipliers: {
    options: {
      resoltion?: Resoluiton
      quality?: Quality
      duration?: Duration
    }
  }[]
}

type BaseModelDefinition = {
  modelProvider: Provider
  id: ModelId
  label: string
  input: {
    aspectRatio?: readonly AspectRatio[]
    resolution?: readonly Resoluiton[]
    quality?: Quality
    duration?: Duration
    imageInput: ImageInput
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

export const supportedImageModels =
  [] as const satisfies readonly ImageModelDefiniton[]

export const supportedVideoModels =
  [] as const satisfies readonly VideoModelDefinition[]

export const SupportedModels = [
  ...supportedImageModels,
  ...supportedVideoModels,
] as const satisfies readonly ModelDefinition[]
