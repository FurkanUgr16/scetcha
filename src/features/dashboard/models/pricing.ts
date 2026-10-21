import type { supportedModels, SupportedModelId } from './models'

/** 1 credit = 1 cent, always. Model prices in `models.ts` are USD. */
const CREDITS_PER_DOLLAR = 100

/** Pricing object of any supported model, as declared in `models.ts`. */
export type ModelPricing = (typeof supportedModels)[number]['pricing']

type Multiplier = NonNullable<
  Extract<ModelPricing, { multipliers: unknown }>['multipliers']
>[number]
type OptionSet = NonNullable<Multiplier['options']>
/** Union of the values models.ts actually keys prices on for `key`. */
type ValueOf<K extends PropertyKey> = OptionSet extends infer O
  ? O extends Record<K, infer V>
    ? V
    : never
  : never

/**
 * Chosen inputs of one generation — the ones a price depends on. `duration` is
 * required for models priced `per second`. Note `resoltion`: that is the
 * (mis)spelling used by the multiplier keys in `models.ts`.
 */
export type PricingOptions = {
  resoltion?: ValueOf<'resoltion'>
  quality?: ValueOf<'quality'>
  mode?: ValueOf<'mode'>
  hasAudio?: ValueOf<'hasAudio'>
  isVideoInput?: ValueOf<'isVideoInput'>
  /** Clip length in seconds, billed against a `second` price. */
  duration?: number
}

/**
 * Convert a USD price into credits: 1 credit = 1 cent.
 * `tokenizer(0.08, 5)` -> 40 credits for 5 seconds @ 0.08 USD/s.
 */
function tokenizer(priceUsd: number, units: number): number {
  return Math.round(priceUsd * units * CREDITS_PER_DOLLAR * 100) / 100
}

/**
 * Credits for one generation (1 image, or one video of `options.duration` seconds).
 *
 * `pricing.base` is a factor when the model has `multipliers` (usually 1) and the
 * price itself when it has none (e.g. `xai/grok-imagine-video-1.5` @ 0.08 USD/s).
 *
 * @throws if a multiplier-priced model has no option set matching `options`, or a
 * `second`-priced model gets no `duration` — it never guesses a price.
 */
export function creditCalculator({
  modelId,
  pricing,
  options = {},
}: {
  modelId: SupportedModelId
  pricing: ModelPricing
  options?: PricingOptions
}): number {
  const seconds = pricing.unit === 'second' ? secondsOf(modelId, options) : 1
  return tokenizer(unitPrice(modelId, pricing, options), seconds)
}

/** USD per unit for the given options, `base` included (factor or price). */
function unitPrice(
  modelId: SupportedModelId,
  pricing: ModelPricing,
  options: PricingOptions,
): number {
  const multipliers = 'multipliers' in pricing ? pricing.multipliers : undefined
  if (!multipliers?.length) return pricing.base

  const selected = options as Record<string, unknown>
  let price: number | undefined
  let best = -1

  for (const multiplier of multipliers) {
    const entries = Object.entries(multiplier.options ?? {})
    // shortcut: a `{ duration: {...} }` option would never match; no model uses one
    // yet — duration is billed as seconds. Add range handling here if one appears.
    const matches = entries.every(([key, value]) => selected[key] === value)
    // most specific option set wins; on a tie the first entry in models.ts wins
    if (matches && entries.length > best) {
      price = multiplier.price
      best = entries.length
    }
  }

  if (price === undefined) {
    throw new Error(
      `creditCalculator: no price for ${modelId} with options ${JSON.stringify(options)}`,
    )
  }

  return price * pricing.base
}

function secondsOf(
  modelId: SupportedModelId,
  { duration }: PricingOptions,
): number {
  if (typeof duration !== 'number' || duration <= 0) {
    throw new Error(
      `creditCalculator: ${modelId} is priced per second, needs a duration`,
    )
  }
  return duration
}
