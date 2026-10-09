type ModelType = 'image' | 'video'

type ImageModelProvider = 'google' | 'kling' | 'openai' | 'xai'
type VideoModelProvider = 'google' | 'kling' | 'alibaba' | 'bytedance'

type Provider = ImageModelProvider | VideoModelProvider
type AspectRatio = {}

type Resolution = {
  resolution?:
    | {
        '1k': number | undefined
        '2k': number | undefined
        '4k': number | undefined
      }
    | {
        '360p': number | undefined
        '720p': number | undefined
        '1080p': number | undefined
        '4k': number | undefined
      }
}

type Pricing = {
  baseConst: number
  resolution: Resolution
}

type SupportedModelDefinition = {
  id: string
  label: string
  modelType: ModelType
  provider: Provider
  pricing: Pricing
}
