import { describe, expect, it } from 'vitest'
import { modelInputs, modelsFor, supportedModels } from './models'

const modelOf = (id: string) => {
  const model = supportedModels.find((m) => m.id === id)
  if (!model) throw new Error(`missing model ${id}`)
  return model
}

describe('modelsFor', () => {
  it('is one provider and one output wide', () => {
    expect(modelsFor('image', 'google').map((model) => model.id)).toEqual([
      'google/nano-banana-2.1',
      'google/nano-banana-2',
      'google/nano-banana-2-lite',
      'google/nano-banana-pro',
      'google/nano-banana',
    ])
  })

  it('keeps a provider that owns both outputs apart', () => {
    // google ships both, so this is the pair a filter could mix up.
    expect(modelsFor('video', 'google').map((model) => model.id)).toEqual([
      'google/veo-3.1',
      'google/veo-3.1-fast',
      'google/gemini-omni-1.1',
    ])

    // grok and bytedance ship both too, under an owner that is not the provider.
    expect(modelsFor('video', 'grok').length).toBeGreaterThan(0)
    expect(modelsFor('video', 'bytedance').length).toBeGreaterThan(0)
  })
})

describe('modelInputs', () => {
  it('falls back to the model’s own first option', () => {
    expect(modelInputs(modelOf('google/nano-banana-pro'))).toEqual({
      aspectRatio: '1:1',
      resolution: '1K',
      prompt: undefined,
      additionalInput: undefined,
    })
  })

  it('keeps what the user picked', () => {
    expect(
      modelInputs(modelOf('google/nano-banana-pro'), {
        aspectRatio: '16:9',
        prompt: 'make it snow',
        additionalInput: 'a/b.png',
      }),
    ).toMatchObject({
      aspectRatio: '16:9',
      resolution: '1K',
      prompt: 'make it snow',
      additionalInput: 'a/b.png',
    })
  })

  it('drops a value the selected model does not offer', () => {
    // OpenAI spells quality, google spells resolution: a node that held an OpenAI
    // setting and now runs a google model must not send it on. `720p` is a real
    // resolution, just not one this model lists.
    expect(
      modelInputs(modelOf('google/nano-banana-pro'), {
        quality: 'max',
        resolution: '720p',
      }),
    ).toMatchObject({ resolution: '1K', aspectRatio: '1:1' })
  })

  it('prefers a listed duration and clamps a ranged one', () => {
    // google/veo-3.1 lists 4, 6, 8.
    expect(
      modelInputs(modelOf('google/veo-3.1'), { duration: 6 }).duration,
    ).toBe(6)
    expect(
      modelInputs(modelOf('google/veo-3.1'), { duration: 7 }).duration,
    ).toBe(4)
    // alibaba/wan-3 declares 2..30 instead.
    expect(
      modelInputs(modelOf('alibaba/wan-3'), { duration: 99 }).duration,
    ).toBe(30)
    expect(modelInputs(modelOf('alibaba/wan-3')).duration).toBe(2)
  })

  it('lets a flag be turned off even where the model declares it', () => {
    // veo declares `hasAudio: true` — it supports audio — which is the default, not
    // an order: the audio multiplier is priced both ways.
    expect(modelInputs(modelOf('google/veo-3.1')).hasAudio).toBe(true)
    expect(
      modelInputs(modelOf('google/veo-3.1'), { hasAudio: false }).hasAudio,
    ).toBe(false)
  })
})
