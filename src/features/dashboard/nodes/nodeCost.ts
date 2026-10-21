import {
  creditCalculator,
  modelInputs,
  supportedModels,
  type PricingOptions,
} from '../models'

import type { NodeInput } from './nodeRegistry'

/**
 * What one node costs, in credits.
 *
 * Priced off `modelInputs` — the very object `replicateInput` builds the prediction
 * from, defaults included — so the price a node is charged is the price of what it
 * actually runs, and a node that never picked a resolution pays its model's first
 * one rather than something invented here.
 *
 * One node, one generation: an image node is billed as the image it was priced for
 * and a video node as `duration` seconds, which is what `creditCalculator` counts.
 *
 * @throws when the node has no model, or the model cannot be priced with these
 * options. Both are the node's own error, so the caller reports it against the node
 * instead of running something it cannot charge for.
 */
export function nodeCredits(inputs: NodeInput | undefined): number {
  const modelId = inputs?.modelId

  if (!modelId) throw new Error('This node has no model set')

  const model = supportedModels.find((item) => item.id === modelId)
  if (!model) throw new Error(`Model ${modelId} is not supported`)

  const chosen = modelInputs(model, inputs)

  return creditCalculator({
    modelId,
    pricing: model.pricing,
    // `resoltion` is the (mis)spelling the multiplier keys use in `models.ts`;
    // an option the model does not declare simply matches nothing, so all of them
    // can be handed over.
    options: {
      // Cast because only `resoltion` is narrower in `PricingOptions` than in
      // `ModelOptions`: no model prices a 3K picture, so a 3K choice is a value
      // `creditCalculator` will (correctly) refuse to match rather than guess.
      resoltion: chosen.resolution as PricingOptions['resoltion'],
      quality: chosen.quality,
      mode: chosen.mode,
      hasAudio: chosen.hasAudio,
      // shortcut: five models (`kling-o1`, the seedances) are priced by whether a
      // video came in, and no model in `models.ts` declares the switch — so nothing
      // can say otherwise and every node is priced as the image/text input it
      // actually is. Declare `isVideoInput` on those models and this stops being
      // used; until then a run fed by a `source-video` edge pays the cheaper tier.
      isVideoInput: chosen.isVideoInput ?? false,
      // shortcut: `google/gemini-omni-1.1` is priced per second but declares no
      // duration, so a node running it is priced as one second — the price of the
      // shortest thing it can make, rather than the guess `creditCalculator` refuses
      // to make. Declare `duration` on that model in `models.ts` and this default
      // stops being used.
      duration: chosen.duration ?? 1,
    },
  })
}

/** One node's place in a run's credit plan. */
export type PlannedNode = {
  id: string
  /** Credits held for this node — its price even when it is skipped, so the
   * message can name what the balance could not cover. 0 when never priced. */
  cost: number
  /** Why the node must not run, in a message for the node itself. */
  error?: string
}

/** Credits are cents, so two decimals is all the precision they ever have. */
const roundCredits = (credits: number) => Math.round(credits * 100) / 100

/**
 * Which nodes a balance can pay for, in run order.
 *
 * Walks `sorted` (topological, so every node sees its ancestors already decided) and
 * keeps a running remainder, which gives the three answers a run needs:
 *
 * - a node more expensive than what is left is skipped with its own price and the
 *   remaining balance in the message — the affordable nodes still run, so a board of
 *   five nodes with credits for four produces four;
 * - a node downstream of a skipped one is skipped too: its input never arrives, so
 *   running it would spend credits on a prediction that cannot work. Nodes on other
 *   branches are untouched;
 * - a node that cannot be priced is skipped for the reason `nodeCredits` gave.
 *   Unpriced means unchargeable, so it never runs.
 *
 * The remainder is decremented for **every** node that runs, not only the ones that
 * end up succeeding: nothing here knows which generation will fail, and a failure
 * must not hand its reservation to a later node. That reservation is what makes
 * `sum(cost) <= balance` true for the whole plan, and so what keeps the balance out
 * of the negatives — a generation that fails is never charged, so a reservation it
 * does not use is simply never spent.
 */
export function planNodeCredits({
  sorted,
  edges,
  balance,
  costOf,
}: {
  sorted: readonly string[]
  edges: ReadonlyArray<{ source: string; target: string }>
  balance: number
  costOf: (id: string) => number
}): Array<PlannedNode> {
  let remaining = balance
  /** Nodes that will produce nothing — everything wired after them is skipped too. */
  const skipped = new Set<string>()

  return sorted.map((id) => {
    const blockedBy = edges
      .filter((edge) => edge.target === id && skipped.has(edge.source))
      .map((edge) => edge.source)

    if (blockedBy.length) {
      skipped.add(id)
      return {
        id,
        cost: 0,
        error: `Skipped: ${blockedBy.join(', ')} produced nothing`,
      }
    }

    let cost = 0
    try {
      cost = costOf(id)
    } catch (error) {
      skipped.add(id)
      return {
        id,
        cost: 0,
        error: error instanceof Error ? error.message : String(error),
      }
    }

    if (cost > remaining) {
      skipped.add(id)
      return {
        id,
        cost,
        error: `Not enough credits: needs ${cost}, ${remaining} left`,
      }
    }

    remaining = roundCredits(remaining - cost)

    return { id, cost }
  })
}
