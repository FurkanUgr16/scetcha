/**
 * Models this app can run on Replicate.
 *
 * Every entry is an official `owner/name` model verified against
 * `GET /v1/models/{owner}/{name}` (input schema) and its replicate.com page
 * (billing tiers) on 2026-10-09. Schemas and prices change without notice —
 * re-check both before adding or editing an entry, do not fill this in from memory.
 */

export type ModelType = 'image' | 'video'

export type ImageModelProvider = 'google' | 'openai' | 'xai'
export type VideoModelProvider = 'google' | 'kling' | 'alibaba' | 'bytedance'

type Provider = ImageModelProvider | VideoModelProvider

/** Replicate model ref. Official models only — a ref is already `owner/name`. */
type ModelRef = `${string}/${string}`

/** `16:9`, an explicit pixel target like `1024x1024`, or one of the auto modes. */
export type AspectRatio =
  | `${number}:${number}`
  | `${number}x${number}`
  | 'auto'
  | 'adaptive'
  | 'match_input_image'

/** Casing is whatever the model's own schema accepts (`1K` for Google, `1k` for xAI). */
export type ImageResolution = '1K' | '2K' | '4K' | '1k' | '2k'
export type VideoResolution = '480p' | '720p' | '1080p' | '4k'
export type Resolution = ImageResolution | VideoResolution

/** USD prices. `tiers` are matched in order; a tier matches when every key it lists equals the input. */
export type Pricing = {
  /** What output is billed in: one generated image, or one second of output video. */
  unit: 'image' | 'second'
  /** Fixed USD charged per run on top of the tier price — our own margin, 0 for a pass-through price. */
  base: number
  tiers: readonly {
    when: {
      resolution?: Resolution
      quality?: 'low' | 'medium' | 'high' | 'xhigh' | 'max'
      mode?: 'standard' | 'pro' | '4k'
      audio?: boolean
    }
    /** USD per `unit`. */
    price: number
  }[]
}

/** Seconds of output a model accepts: a fixed set, or a range the model clamps to. */
type DurationSpec =
  | { readonly values: readonly number[]; readonly default: number }
  | { readonly min: number; readonly max: number; readonly default: number }

type ModelBase = {
  /** Replicate model ref — also our id. */
  id: ModelRef
  label: string
  provider: Provider
  pricing: Pricing
  aspectRatios: readonly AspectRatio[]
  defaultAspectRatio: AspectRatio
  /** Absent when the model has no resolution input (GPT Image sizes through `aspect_ratio` + `quality`, Kling through `mode`). */
  resolutions?: readonly Resolution[]
  defaultResolution?: Resolution
}

type ImageDefinition = ModelBase & {
  modelType: 'image'
  /** GPT Image returns one URL per image, the rest return a single URL. */
  output: 'string' | 'string[]'
}

type VideoDefinition = ModelBase & {
  modelType: 'video'
  duration: DurationSpec
  output: 'string'
}

export type SupportedModelDefinition = ImageDefinition | VideoDefinition

export const SUPPORTED_MODELS = [
  {
    id: 'google/nano-banana-2.1',
    label: 'Nano Banana 2.1',
    modelType: 'image',
    provider: 'google',
    aspectRatios: [
      'match_input_image',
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
    defaultAspectRatio: 'match_input_image',
    resolutions: ['1K', '2K', '4K'],
    defaultResolution: '1K',
    output: 'string',
    pricing: {
      unit: 'image',
      base: 0,
      tiers: [
        { when: { resolution: '1K' }, price: 0.0336 },
        { when: { resolution: '2K' }, price: 0.0504 },
        { when: { resolution: '4K' }, price: 0.1134 },
      ],
    },
  },
  {
    id: 'openai/gpt-image-2.5-sunburst',
    label: 'GPT Image 2.5',
    modelType: 'image',
    provider: 'openai',
    aspectRatios: [
      '1:1',
      '3:2',
      '2:3',
      '4:3',
      '3:4',
      '16:9',
      '9:16',
      'auto',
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
    defaultAspectRatio: '1:1',
    output: 'string[]',
    pricing: {
      unit: 'image',
      base: 0,
      // `quality: 'auto'` is billed as the variant it resolves to; the last tier is the estimate.
      tiers: [
        { when: { quality: 'low' }, price: 0.012 },
        { when: { quality: 'medium' }, price: 0.047 },
        { when: { quality: 'high' }, price: 0.128 },
        { when: { quality: 'xhigh' }, price: 0.25 },
        { when: { quality: 'max' }, price: 0.5 },
        { when: {}, price: 0.25 },
      ],
    },
  },
  {
    id: 'xai/grok-imagine-image-2',
    label: 'Grok Imagine Image 2',
    modelType: 'image',
    provider: 'xai',
    aspectRatios: [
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
      'auto',
    ],
    defaultAspectRatio: '1:1',
    resolutions: ['1k', '2k'],
    defaultResolution: '2k',
    output: 'string',
    // Flat price — 1k/2k and low/medium do not change it.
    pricing: { unit: 'image', base: 0, tiers: [{ when: {}, price: 0.04 }] },
  },
  {
    id: 'google/veo-3.1',
    label: 'Veo 3.1',
    modelType: 'video',
    provider: 'google',
    aspectRatios: ['16:9', '9:16'],
    defaultAspectRatio: '16:9',
    resolutions: ['720p', '1080p'],
    defaultResolution: '1080p',
    duration: { values: [4, 6, 8], default: 8 },
    output: 'string',
    pricing: {
      unit: 'second',
      base: 0,
      tiers: [
        { when: { audio: true }, price: 0.4 },
        { when: { audio: false }, price: 0.2 },
      ],
    },
  },
  {
    // Kling models are published under the `kwaivgi` owner on Replicate.
    id: 'kwaivgi/kling-v3-video',
    label: 'Kling 3.0 Video',
    modelType: 'video',
    provider: 'kling',
    aspectRatios: ['16:9', '9:16', '1:1'],
    defaultAspectRatio: '16:9',
    duration: { min: 3, max: 15, default: 5 },
    output: 'string',
    pricing: {
      unit: 'second',
      base: 0,
      tiers: [
        { when: { mode: 'standard', audio: false }, price: 0.168 },
        { when: { mode: 'standard', audio: true }, price: 0.252 },
        { when: { mode: 'pro', audio: false }, price: 0.224 },
        { when: { mode: 'pro', audio: true }, price: 0.336 },
        { when: { mode: '4k' }, price: 0.42 },
      ],
    },
  },
  {
    id: 'alibaba/wan-3',
    label: 'Wan 3.0',
    modelType: 'video',
    provider: 'alibaba',
    aspectRatios: ['adaptive', '16:9', '9:16', '1:1', '4:3', '3:4'],
    defaultAspectRatio: 'adaptive',
    resolutions: ['480p', '720p', '1080p'],
    defaultResolution: '1080p',
    duration: { min: 2, max: 30, default: 5 },
    output: 'string',
    pricing: {
      unit: 'second',
      base: 0,
      tiers: [
        { when: { resolution: '480p' }, price: 0.025 },
        { when: { resolution: '720p' }, price: 0.05 },
        { when: { resolution: '1080p' }, price: 0.1 },
      ],
    },
  },
  {
    id: 'bytedance/seedance-2.0',
    label: 'Seedance 2.0',
    modelType: 'video',
    provider: 'bytedance',
    aspectRatios: [
      '16:9',
      '4:3',
      '1:1',
      '3:4',
      '9:16',
      '21:9',
      '9:21',
      'adaptive',
    ],
    defaultAspectRatio: '16:9',
    resolutions: ['480p', '720p', '1080p', '4k'],
    defaultResolution: '720p',
    // -1 lets the model pick the length.
    duration: { min: -1, max: 15, default: 5 },
    output: 'string',
    pricing: {
      unit: 'second',
      base: 0,
      // shortcut: these are the no-video-input prices; passing `reference_videos` costs
      // ~1.25x (0.10 / 0.22 / 0.55 / 1.25). Add a `videoInput` tier key if we ever bill for it.
      tiers: [
        { when: { resolution: '480p' }, price: 0.08 },
        { when: { resolution: '720p' }, price: 0.18 },
        { when: { resolution: '1080p' }, price: 0.45 },
        { when: { resolution: '4k' }, price: 1 },
      ],
    },
  },
] as const satisfies readonly SupportedModelDefinition[]

type AllDefinitions = (typeof SUPPORTED_MODELS)[number]

export type ModelId = AllDefinitions['id']
export type ImageModelId = Extract<AllDefinitions, { modelType: 'image' }>['id']
export type VideoModelId = Extract<AllDefinitions, { modelType: 'video' }>['id']

/** The registry entry for one id — where every per-model literal type comes from. */
export type Definition<ID extends ModelId = ModelId> = Extract<
  AllDefinitions,
  { id: ID }
>

export const MODEL_BY_ID: { readonly [ID in ModelId]: Definition<ID> } =
  Object.fromEntries(SUPPORTED_MODELS.map((model) => [model.id, model])) as {
    readonly [ID in ModelId]: Definition<ID>
  }

export type AspectRatioFor<ID extends ModelId> =
  Definition<ID>['aspectRatios'][number]

/** `never` for models without a resolution input. */
export type ResolutionFor<ID extends ModelId> =
  Definition<ID> extends {
    resolutions: readonly (infer R extends Resolution)[]
  }
    ? R
    : never

/** Literal seconds where the schema is an enum, plain `number` where it is a range. */
export type DurationFor<ID extends VideoModelId> =
  Definition<ID>['duration'] extends {
    values: readonly (infer V extends number)[]
  }
    ? V
    : number

/** URL(s) the prediction finishes with. Output file URLs expire after an hour. */
export type ModelOutput<ID extends ModelId> =
  Definition<ID> extends { output: 'string[]' } ? string[] : string

/**
 * The inputs we send per model, typed against that model's own schema. Everything
 * omitted here is left at the schema default on purpose (see run-models skill).
 * File inputs are HTTPS URLs — pass a `replicate.files.create` result's `urls.get`.
 */
export interface ModelInputMap {
  'google/nano-banana-2.1': {
    prompt: string
    aspect_ratio?: AspectRatioFor<'google/nano-banana-2.1'>
    resolution?: ResolutionFor<'google/nano-banana-2.1'>
    /** Reference images to edit or fuse, up to 14. */
    image_input?: string[]
    output_format?: 'jpg' | 'png'
    google_search?: boolean
    image_search?: boolean
  }
  'openai/gpt-image-2.5-sunburst': {
    prompt: string
    aspect_ratio?: AspectRatioFor<'openai/gpt-image-2.5-sunburst'>
    quality?: 'low' | 'medium' | 'high' | 'xhigh' | 'max' | 'auto'
    input_images?: string[]
    /** 1-10. */
    number_of_images?: number
    background?: 'auto' | 'transparent' | 'opaque'
    moderation?: 'auto' | 'low'
    output_format?: 'png' | 'jpeg' | 'webp'
  }
  'xai/grok-imagine-image-2': {
    prompt: string
    aspect_ratio?: AspectRatioFor<'xai/grok-imagine-image-2'>
    resolution?: ResolutionFor<'xai/grok-imagine-image-2'>
    quality?: 'low' | 'medium'
    /** Set to edit an existing image instead of generating one. */
    image?: string
  }
  'google/veo-3.1': {
    prompt: string
    aspect_ratio?: AspectRatioFor<'google/veo-3.1'>
    resolution?: ResolutionFor<'google/veo-3.1'>
    duration?: DurationFor<'google/veo-3.1'>
    /** First frame. */
    image?: string
    last_frame?: string
    reference_images?: string[]
    generate_audio?: boolean
    negative_prompt?: string
    seed?: number
  }
  'kwaivgi/kling-v3-video': {
    prompt: string
    aspect_ratio?: AspectRatioFor<'kwaivgi/kling-v3-video'>
    mode?: 'standard' | 'pro' | '4k'
    /** 3-15. */
    duration?: DurationFor<'kwaivgi/kling-v3-video'>
    start_image?: string
    end_image?: string
    generate_audio?: boolean
    negative_prompt?: string
  }
  'alibaba/wan-3': {
    prompt: string
    aspect_ratio?: AspectRatioFor<'alibaba/wan-3'>
    resolution?: ResolutionFor<'alibaba/wan-3'>
    /** 2-30. */
    duration?: DurationFor<'alibaba/wan-3'>
    image?: string
    negative_prompt?: string
    enable_prompt_expansion?: boolean
    seed?: number
  }
  'bytedance/seedance-2.0': {
    prompt: string
    aspect_ratio?: AspectRatioFor<'bytedance/seedance-2.0'>
    resolution?: ResolutionFor<'bytedance/seedance-2.0'>
    /** -1 (model decides) or 1-15. */
    duration?: DurationFor<'bytedance/seedance-2.0'>
    image?: string
    last_frame_image?: string
    /** Referenced from the prompt as `[Image1]`, `[Video1]`, `[Audio1]`. */
    reference_images?: string[]
    reference_videos?: string[]
    reference_audios?: string[]
    generate_audio?: boolean
    seed?: number
  }
}

export type ModelInput<ID extends ModelId> = ModelInputMap[ID]
