import { describe, expect, it } from 'vitest'
import { supportedModels } from './models'
import { creditCalculator } from './pricing'

const pricingOf = (id: string) => {
  const model = supportedModels.find((m) => m.id === id)
  if (!model) throw new Error(`missing model ${id}`)
  return model.pricing
}

describe('creditCalculator', () => {
  it('tokenizes a flat model by its base constant', () => {
    // xai/grok-imagine-video-1.5: 0.08 USD/s, no multipliers -> 8 credits/s
    expect(
      creditCalculator({
        modelId: 'xai/grok-imagine-video-1.5',
        pricing: pricingOf('xai/grok-imagine-video-1.5'),
        options: { duration: 6 },
      }),
    ).toBe(48)
    // google/nano-banana: 0.039 USD/image -> 3.9 credits for one image
    expect(
      creditCalculator({
        modelId: 'google/nano-banana',
        pricing: pricingOf('google/nano-banana'),
      }),
    ).toBe(3.9)
  })

  it('is resolution * duration * price for per-second models', () => {
    // bytedance/seedance-2.0 @ 480p, no video input: 0.08 USD/s
    expect(
      creditCalculator({
        modelId: 'bytedance/seedance-2.0',
        pricing: pricingOf('bytedance/seedance-2.0'),
        options: { resoltion: '480p', isVideoInput: false, duration: 5 },
      }),
    ).toBe(40)
  })

  it('picks the most specific multiplier', () => {
    // kwaivgi/kling-v3-video: {pro, false} (2 keys) beats {pro} (1 key)
    expect(
      creditCalculator({
        modelId: 'kwaivgi/kling-v3-video',
        pricing: pricingOf('kwaivgi/kling-v3-video'),
        options: { mode: 'pro', hasAudio: false, duration: 5 },
      }),
    ).toBe(112)
  })

  it('charges one image for image models', () => {
    expect(
      creditCalculator({
        modelId: 'google/nano-banana-2.1',
        pricing: pricingOf('google/nano-banana-2.1'),
        options: { resoltion: '4K' },
      }),
    ).toBe(11.34)
  })

  it('throws instead of guessing when nothing matches', () => {
    expect(() =>
      creditCalculator({
        modelId: 'google/veo-3.1',
        pricing: pricingOf('google/veo-3.1'),
        options: { duration: 8 },
      }),
    ).toThrow(/google\/veo-3.1/)
  })

  it('throws when a per-second model gets no duration', () => {
    expect(() =>
      creditCalculator({
        modelId: 'xai/grok-imagine-video-1.5',
        pricing: pricingOf('xai/grok-imagine-video-1.5'),
      }),
    ).toThrow(/duration/)
  })

  it('prices every supported model with its first multiplier option set', () => {
    for (const model of supportedModels) {
      const multipliers =
        'multipliers' in model.pricing ? model.pricing.multipliers : undefined
      const options = {
        ...multipliers?.[0]?.options,
        ...(model.pricing.unit === 'second' ? { duration: 10 } : {}),
      }
      expect(
        creditCalculator({
          modelId: model.id,
          pricing: model.pricing,
          options,
        }),
      ).toBeGreaterThan(0)
    }
  })
})
