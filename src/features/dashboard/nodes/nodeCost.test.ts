import { describe, expect, it } from 'vitest'

import { supportedModels, type SupportedModelId } from '../models/index'
import { nodeCredits, planNodeCredits } from './nodeCost'

const cost = (modelId: SupportedModelId, inputs = {}) =>
  nodeCredits({ modelId, prompt: 'a cat', ...inputs })

describe('nodeCredits', () => {
  it('prices an image node by its model and resolution', () => {
    // google/nano-banana-2.1 declares 1K/2K/4K at 0.0336 / 0.0504 / 0.1134 USD.
    expect(cost('google/nano-banana-2.1', { resolution: '4K' })).toBe(11.34)
    expect(cost('google/nano-banana-2.1', { resolution: '1K' })).toBe(3.36)
  })

  it('falls back to the model’s own first option, the way a run does', () => {
    // Nothing picked: `modelInputs` — the same resolution `replicateInput` sends —
    // gives 1K, so the node is charged for the picture it actually produces.
    expect(cost('google/nano-banana-2.1')).toBe(3.36)
  })

  it('prices a video node by the second', () => {
    // xai/grok-imagine-video-1.5 is 0.08 USD/s with no multipliers.
    expect(cost('xai/grok-imagine-video-1.5', { duration: 6 })).toBe(48)
  })

  it('reads the option that moves a model’s price', () => {
    // kwaivgi/kling-v3-video: pro + audio is a different tier than pro alone.
    expect(
      cost('kwaivgi/kling-v3-video', {
        mode: 'pro',
        hasAudio: false,
        duration: 5,
      }),
    ).toBe(112)
  })

  it('prices a model whose price keys on a switch no node has', () => {
    // kwaivgi/kling-o1 prices std/video-input apart and no model declares the
    // switch, so a node is priced as the image-or-text input it is: 0.084 USD/s.
    expect(cost('kwaivgi/kling-o1', { duration: 3 })).toBe(25.2)
  })

  it('refuses a node it cannot charge for', () => {
    expect(() => nodeCredits({ prompt: 'a cat' })).toThrow(/no model/)
    expect(() => nodeCredits({ modelId: 'someone/unknown' as never })).toThrow(
      /not supported/,
    )
    expect(() => nodeCredits(undefined)).toThrow(/no model/)
  })

  it('prices every supported model with the options a node starts with', () => {
    // A model `models.ts` lists and `creditCalculator` cannot price would be a node
    // that can never run — the plan skips it as unpriceable. This is the test that
    // says a freshly added node is not one of those.
    for (const model of supportedModels) {
      expect(
        nodeCredits({ modelId: model.id, prompt: 'a cat' }),
      ).toBeGreaterThan(0)
    }
  })
})

describe('planNodeCredits', () => {
  const plan = (
    ids: string[],
    balance: number,
    prices: Record<string, number | undefined>,
    edges: Array<{ source: string; target: string }> = [],
  ) =>
    planNodeCredits({
      sorted: ids,
      edges,
      balance,
      costOf: (id) => {
        const price = prices[id]
        if (price === undefined) throw new Error(`no price for ${id}`)
        return price
      },
    })

  const errored = (planned: ReturnType<typeof plan>) =>
    planned.filter((node) => node.error).map((node) => node.id)

  it('runs what the balance covers and reports the rest', () => {
    // The five-node board from the requirement: credits for four.
    const planned = plan(
      ['n_1', 'n_2', 'n_3', 'n_4', 'n_5'],
      15,
      Object.fromEntries(
        ['n_1', 'n_2', 'n_3', 'n_4', 'n_5'].map((id) => [id, 3.36]),
      ),
    )

    expect(errored(planned)).toEqual(['n_5'])
    expect(planned[4]?.error).toMatch(
      /Not enough credits: needs 3.36, 1.56 left/,
    )
    // The affordable nodes carry no error, so the run keeps going past the fifth.
    expect(planned.slice(0, 4).every((node) => !node.error)).toBe(true)
  })

  it('never plans more than the balance', () => {
    for (const balance of [0, 1, 3.36, 10, 11.34, 100]) {
      const planned = plan(['a', 'b', 'c'], balance, { a: 6, b: 6, c: 6 })
      const spend = planned
        .filter((node) => !node.error)
        .reduce((sum, node) => sum + node.cost, 0)

      expect(spend).toBeLessThanOrEqual(balance)
    }
  })

  it('skips nothing but the unaffordable node itself when it has no children', () => {
    const planned = plan(['cheap', 'pricey'], 5, { cheap: 4, pricey: 10 })

    expect(errored(planned)).toEqual(['pricey'])
    expect(planned[0]).toEqual({ id: 'cheap', cost: 4 })
  })

  it('skips a node whose upstream produced nothing', () => {
    // n_1 -> n_2 -> n_3 with a second, paid-for branch.
    const planned = plan(
      ['n_1', 'n_2', 'n_3', 'other'],
      5,
      { n_1: 10, n_2: 1, n_3: 1, other: 5 },
      [
        { source: 'n_1', target: 'n_2' },
        { source: 'n_2', target: 'n_3' },
      ],
    )

    // The whole chain goes: an empty input would spend credits on a prediction that
    // cannot work. `other`, on its own branch, is untouched.
    expect(errored(planned)).toEqual(['n_1', 'n_2', 'n_3'])
    expect(planned[1]?.error).toMatch(/n_1 produced nothing/)
    expect(planned[2]?.error).toMatch(/n_2 produced nothing/)
    expect(planned[3]?.error).toBeUndefined()
  })

  it('reports an unpriceable node as that node’s error instead of running it', () => {
    const planned = plan(['broken', 'child'], 100, { child: 1 }, [
      { source: 'broken', target: 'child' },
    ])

    expect(planned[0]).toEqual({
      id: 'broken',
      cost: 0,
      error: 'no price for broken',
    })
    expect(planned[1]?.error).toMatch(/broken produced nothing/)
  })

  it('skips every node on an empty balance', () => {
    const planned = plan(['a', 'b'], 0, { a: 0.5, b: 0.5 })

    expect(errored(planned)).toEqual(['a', 'b'])
    expect(
      planned.every((node) => /Not enough credits/.test(node.error ?? '')),
    ).toBe(true)
  })
})
