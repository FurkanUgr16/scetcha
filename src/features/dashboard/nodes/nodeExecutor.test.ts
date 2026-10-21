import { describe, expect, it } from 'vitest'

import { replicateInput } from './nodeExecutor'
import type { SupportedModelId } from '../models/index'

const input = (
  id: SupportedModelId,
  inputs: Parameters<typeof replicateInput>[1],
) => replicateInput(id, inputs)

describe('replicateInput', () => {
  it('sends the option sets under the names the model uses', () => {
    // `aspectRatio`/`hasAudio` are this app's words; veo spells them otherwise, and
    // a duration is the seconds it runs for either way.
    expect(
      input('google/veo-3.1', {
        prompt: 'a cat',
        aspectRatio: '16:9',
        resolution: '720p',
        duration: 8,
        hasAudio: false,
      }),
    ).toEqual({
      prompt: 'a cat',
      aspect_ratio: '16:9',
      resolution: '720p',
      duration: 8,
      generate_audio: false,
    })
  })

  it('names the reference image whatever that model calls it', () => {
    // A google image model edits a list, a video model takes the first frame.
    expect(
      input('google/nano-banana-2', {
        prompt: 'make it snow',
        additionalInput: ['https://a.png', 'https://b.png'],
      }).image_input,
    ).toEqual(['https://a.png', 'https://b.png'])

    expect(
      input('google/veo-3.1', {
        prompt: 'make it move',
        additionalInput: ['https://a.png', 'https://b.png'],
      }).image,
    ).toBe('https://a.png')
  })

  it('uses the parameter name and the spelling of the model that has neither', () => {
    // Seedream has no `resolution`: it has `size`, and its enum is uppercase.
    expect(
      input('bytedance/seedream-5-lite', { prompt: 'a dog', resolution: '3K' })
        .size,
    ).toBe('3K')
  })

  it('drops what the model has no parameter for', () => {
    // The first Grok image model declares quality and resolution here but ships
    // neither, and a prediction rejects an input it does not know.
    const grok = input('xai/grok-imagine-image', {
      prompt: 'a bird',
      quality: 'low',
      resolution: '1k',
    })

    expect(grok).not.toHaveProperty('quality')
    expect(grok).not.toHaveProperty('resolution')
    expect(grok.aspect_ratio).toBe('1:1')

    // Kling O1 prices by audio but has no audio parameter either.
    expect(
      input('kwaivgi/kling-o1', { prompt: 'a car', hasAudio: true }),
    ).not.toHaveProperty('generate_audio')
  })

  it('never sends a pricing flag', () => {
    // `isVideoInput` picks a Seedance price tier; the model works out its own input.
    expect(
      input('bytedance/seedance-2.5', {
        prompt: 'a train',
        isVideoInput: true,
      }),
    ).not.toHaveProperty('is_video_input')
  })

  it('fails on the input the model cannot run without', () => {
    expect(() =>
      input('xai/grok-imagine-video-1.5', { prompt: 'a cat' }),
    ).toThrow('needs an input image')
    expect(() => input('google/nano-banana-2', { prompt: '   ' })).toThrow(
      'needs a prompt',
    )
  })
})
