import { describe, expect, expectTypeOf, it } from 'vitest'

import {
  MODEL_BY_ID,
  SUPPORTED_MODELS,
  type AspectRatioFor,
  type DurationFor,
  type ModelInput,
  type ModelOutput,
  type ResolutionFor,
} from './models'

describe('model registry', () => {
  it('indexes every model by id', () => {
    expect(Object.keys(MODEL_BY_ID)).toHaveLength(SUPPORTED_MODELS.length)
    for (const model of SUPPORTED_MODELS) {
      expect(MODEL_BY_ID[model.id].label).toBe(model.label)
    }
  })

  it('narrows each option to what that model actually accepts', () => {
    expectTypeOf<AspectRatioFor<'google/veo-3.1'>>().toEqualTypeOf<
      '16:9' | '9:16'
    >()
    expectTypeOf<ResolutionFor<'openai/gpt-image-2.5-sunburst'>>().toBeNever()
    expectTypeOf<DurationFor<'google/veo-3.1'>>().toEqualTypeOf<4 | 6 | 8>()
    // range-based durations stay plain numbers
    expectTypeOf<DurationFor<'alibaba/wan-3'>>().toEqualTypeOf<number>()
    expectTypeOf<ModelOutput<'openai/gpt-image-2.5-sunburst'>>().toEqualTypeOf<
      string[]
    >()
    expectTypeOf<ModelOutput<'google/veo-3.1'>>().toEqualTypeOf<string>()

    const input: ModelInput<'google/veo-3.1'> = {
      prompt: 'x',
      // @ts-expect-error 4:3 is not in veo-3.1's aspect ratios
      aspect_ratio: '4:3',
    }
    void input
  })
})
