import type Replicate from 'replicate'

import {
  modelInputs,
  supportedModels,
  type ModelOptions,
  type SupportedModelId,
} from '../models'
import { mediaList } from '../project/workflow'
import type { NodeInput } from './nodeRegistry'

/**
 * How one model is *called*, as opposed to how it is declared.
 *
 * `models.ts` names its option sets after this app (`aspectRatio`, `hasAudio`,
 * `additionalInput`); a prediction names its parameters after itself. Every name
 * here was read off that model's own schema —
 * `GET /v1/models/{owner}/{name}` →
 * `latest_version.openapi_schema.components.schemas.Input.properties` — and not
 * remembered: the providers disagree about almost everything, and the schemas
 * move under us. The `Record<SupportedModelId, …>` on the table below is what
 * forces a new model in `models.ts` to be looked up here before it can run.
 */
type ModelParams = {
  /**
   * Replicate's name for `additionalInput` — the field no two providers spell the
   * same (`image_input`, `input_images`, `images`, `image`, `start_image`,
   * `reference_images`, and once `video`).
   *
   * `list` means the parameter takes every image the node holds; a model without
   * it takes one, so the first wins. `required` marks the models that fail without
   * an input image at all (`image` / `reference_images` / `video` in their
   * `required`), where a run would otherwise pay for a 400.
   */
  media: { name: string; list?: boolean; required?: boolean }
  /** An option this model spells differently than its snake_case name. */
  rename?: Partial<Record<keyof ModelOptions, string>>
  /**
   * Option sets `models.ts` declares for this model but Replicate has no parameter
   * for. A prediction rejects an input it does not know, so these are dropped
   * rather than sent — the editor still shows the switch, the price still reads it.
   */
  omit?: readonly (keyof ModelOptions)[]
}

const media = (name: string, list = false) => ({ media: { name, list } })

const IMAGE_INPUT = media('image_input', true)
const IMAGE = media('image')
const START_IMAGE = media('start_image')

/** Renames that hold for every model — the rest are per model, in the table below. */
const RENAMED: Partial<Record<keyof ModelOptions, string>> = {
  hasAudio: 'generate_audio',
}

/**
 * Fields that exist for the editor or the price and never go over the wire:
 * `additionalInput` becomes `media.name` below, and `isVideoInput` only picks a
 * price tier (a Kling/Seedance run prices by whether a video came in, which the
 * model works out from its own input rather than from a flag).
 */
const NEVER_SENT: readonly string[] = ['additionalInput', 'isVideoInput']

const REPLICATE_PARAMS: Record<SupportedModelId, ModelParams> = {
  // google — every nano-banana edits a list of images.
  'google/nano-banana-2.1': IMAGE_INPUT,
  'google/nano-banana-2': IMAGE_INPUT,
  'google/nano-banana-2-lite': IMAGE_INPUT,
  'google/nano-banana-pro': IMAGE_INPUT,
  'google/nano-banana': IMAGE_INPUT,

  // openai
  'openai/gpt-image-2.5-flare': media('input_images', true),
  'openai/gpt-image-2.5-sunburst': media('input_images', true),
  'openai/gpt-image-2': media('input_images', true),

  // black-forest-labs
  'black-forest-labs/flux-3-image': media('images', true),

  // bytedance — image: the size parameter is `size`, and it spells `2K`/`3K`.
  'bytedance/seedream-5-lite': {
    ...IMAGE_INPUT,
    rename: { resolution: 'size' },
  },

  // xAI image — the first model has neither quality nor resolution.
  'xai/grok-imagine-image-2': IMAGE,
  'xai/grok-imagine-image': {
    ...IMAGE,
    omit: ['quality', 'resolution'],
  },

  // google video — `image` is the first frame.
  'google/veo-3.1': IMAGE,
  'google/veo-3.1-fast': IMAGE,
  'google/gemini-omni-1.1': IMAGE,

  // alibaba
  'alibaba/wan-3-prime': IMAGE,
  'alibaba/wan-3': IMAGE,
  'alibaba/happyhorse-1.1': media('images', true),

  // kwaivgi
  'kwaivgi/kling-v3-video': START_IMAGE,
  'kwaivgi/kling-v3-omni-video': START_IMAGE,
  'kwaivgi/kling-o1': { ...START_IMAGE, omit: ['hasAudio'] },
  'kwaivgi/kling-v2.6': START_IMAGE,

  // xAI video — these three cannot run without their media.
  'xai/grok-imagine-video-1.5': { media: { name: 'image', required: true } },
  'xai/grok-imagine-r2v': {
    media: { name: 'reference_images', list: true, required: true },
  },
  // The only model fed by a `source-video` edge rather than an image.
  'xai/grok-imagine-video-extension': {
    media: { name: 'video', required: true },
  },
  'xai/grok-imagine-video': IMAGE,

  // bytedance video
  'bytedance/seedance-2.5': IMAGE,
  'bytedance/seedance-2.0': IMAGE,
  'bytedance/seedance-2.0-fast': IMAGE,
}

/** `aspectRatio` -> `aspect_ratio`: what every option is called unless renamed above. */
const toSnakeCase = (key: string) =>
  key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)

/**
 * A node's inputs as one model's prediction input.
 *
 * Built on `modelInputs`, which already keeps only the option sets this model
 * declares and fills the rest from its own list — so what a run sends and what the
 * editor shows cannot disagree. What is left is the naming: snake_case for the
 * options, `RENAMED`/`REPLICATE_PARAMS` for the exceptions, `additionalInput` under
 * this model's media name, and nothing for `NEVER_SENT`.
 *
 * `additionalInput` arrives as urls here rather than as storage keys: presigning is
 * the run's job (see `src/trigger/run-workflow`), not this one.
 */
export function replicateInput(
  modelId: SupportedModelId,
  inputs: NodeInput,
): Record<string, unknown> {
  const model = supportedModels.find((item) => item.id === modelId)
  if (!model) throw new Error(`Model ${modelId} is not supported`)

  const params = REPLICATE_PARAMS[modelId]
  const omitted = new Set<string>(params.omit ?? [])
  const input: Record<string, unknown> = {}

  for (const [entry, value] of Object.entries(modelInputs(model, inputs))) {
    // `modelInputs` reads its keys off the model, which is the same constraint
    // `ModelOptions` states — the loop just cannot show that to TS.
    const key = entry as keyof ModelOptions

    if (
      value === undefined ||
      value === '' ||
      NEVER_SENT.includes(key) ||
      omitted.has(key)
    )
      continue

    input[params.rename?.[key] ?? RENAMED[key] ?? toSnakeCase(key)] = value
  }

  // Every model needs the instruction, and a node whose prompt was wiped would
  // otherwise spend its credits on a 400.
  if (typeof input.prompt !== 'string' || !input.prompt.trim())
    throw new Error(`${model.label} needs a prompt`)

  const references = mediaList(inputs.additionalInput)
  if (params.media.required && !references.length)
    throw new Error(`${model.label} needs an input image`)

  // Sent as given, keys included: a key that nobody presigned should fail the
  // prediction loudly rather than quietly drop the reference and draw something
  // else.
  if (references.length) {
    input[params.media.name] = params.media.list ? references : references[0]
  }

  return input
}

export type NodeContext = {
  modelId: SupportedModelId
  /** The node's inputs, with `additionalInput` already resolved to fetchable urls. */
  inputs: NodeInput
  replicate: Replicate
}

/**
 * Run one node: its model, its inputs, the urls it produced.
 *
 * One function for every node type on purpose — a node type is one
 * (output, provider) pair and the differences between them are all *names*, which
 * live in `REPLICATE_PARAMS`. `replicate.run` creates the prediction and polls it
 * to a terminal state, which is what a task step wants to wait on.
 *
 * The urls come back as-is and expire after an hour; keeping them past that means
 * copying them into object storage.
 */
export async function runNode({
  modelId,
  inputs,
  replicate,
}: NodeContext): Promise<string[]> {
  const output = await replicate.run(modelId, {
    input: replicateInput(modelId, inputs),
  })

  return urlsOf(output)
}

/**
 * A prediction's output as urls: a string, a list of them, or a `FileOutput` (which
 * stringifies to its url). Anything that is not a url — no output, a structure this
 * app cannot show on a node — drops out.
 */
function urlsOf(value: unknown): string[] {
  return (Array.isArray(value) ? value : [value])
    .map((item) => String(item))
    .filter((url) => url.startsWith('http'))
}
