import { describe, expect, it } from 'vitest'

import {
  interpolate,
  interpolateInputs,
  resolveAdditionalInput,
} from './workflow'
import type { NodesType } from '../nodes/nodeRegistry'

/** The two fields of a board node the passthrough reads. */
const node = (id: string, output?: string | string[]) =>
  ({ id, data: { type: 'image-google', output } }) as Pick<
    NodesType,
    'id' | 'data'
  >

describe('interpolate', () => {
  const outputs = {
    n_1: { title: 'A cat', items: [{ name: 'first' }, { name: 'second' }] },
    n_2: { urls: ['https://a.png', 'https://b.png'] },
    n_3: { meta: { width: 1024 }, nothing: null },
  }

  it('swaps a placeholder for the value it points at', () => {
    expect(interpolate('title: {{ n_1.title }}', outputs)).toBe('title: A cat')
  })

  it('resolves nested paths and array indexes, many per field', () => {
    expect(
      interpolate(
        '{{n_1.items[0].name}} then {{ n_1.items[ 1 ].name }}',
        outputs,
      ),
    ).toBe('first then second')
  })

  it('drops a missing path, node id or value for an empty string', () => {
    expect(interpolate('a{{ n_1.missing.deep }}b', outputs)).toBe('ab')
    expect(interpolate('a{{ gone.title }}b', outputs)).toBe('ab')
    expect(interpolate('a{{ n_3.nothing }}b', outputs)).toBe('ab')
  })

  it('inlines an object or array as JSON', () => {
    expect(interpolate('{{ n_3.meta }}', outputs)).toBe('{"width":1024}')
    expect(interpolate('{{ n_2.urls }}', outputs)).toBe(
      '["https://a.png","https://b.png"]',
    )
  })

  it('leaves text without a placeholder alone', () => {
    expect(interpolate('a plain prompt', outputs)).toBe('a plain prompt')
    expect(interpolate('{{   }}', outputs)).toBe('')
  })
})

describe('interpolateInputs', () => {
  const outputs = {
    n_1: { title: 'A cat', urls: ['https://a.png'] },
  }

  it('resolves the text fields and leaves the rest of the shape alone', () => {
    expect(
      interpolateInputs(
        {
          modelId: 'google/nano-banana-2.1',
          prompt: 'draw {{ n_1.title }}',
          duration: 6,
          hasAudio: false,
          resolution: '480p',
        },
        outputs,
      ),
    ).toEqual({
      modelId: 'google/nano-banana-2.1',
      prompt: 'draw A cat',
      duration: 6,
      hasAudio: false,
      resolution: '480p',
    })
  })

  it('resolves a list-valued field element by element', () => {
    expect(
      interpolateInputs(
        { additionalInput: ['{{ n_1.urls[0] }}', 'kept.png'] },
        outputs,
      ),
    ).toEqual({ additionalInput: ['https://a.png', 'kept.png'] })
  })

  it('takes a node with no inputs at all', () => {
    expect(interpolateInputs(undefined, outputs)).toEqual({})
  })
})

describe('resolveAdditionalInput', () => {
  const nodes = [
    node('upload', 'assets/cat.png'),
    node('gen', ['https://out/1.png', 'https://out/2.png']),
    node('empty', []),
    node('target'),
  ]
  const intoTarget = (source: string) => ({ source, target: 'target' })

  it('pulls the output of the node wired into it', () => {
    expect(
      resolveAdditionalInput(undefined, 'target', nodes, [
        intoTarget('upload'),
      ]),
    ).toBe('assets/cat.png')
  })

  it("keeps the node's own reference image ahead of the incoming ones", () => {
    expect(
      resolveAdditionalInput({ additionalInput: 'own.png' }, 'target', nodes, [
        intoTarget('upload'),
      ]),
    ).toEqual(['own.png', 'assets/cat.png'])
  })

  it("flattens a run's several urls and collapses a lone one back to a string", () => {
    expect(
      resolveAdditionalInput(undefined, 'target', nodes, [intoTarget('gen')]),
    ).toEqual(['https://out/1.png', 'https://out/2.png'])
    expect(
      resolveAdditionalInput(undefined, 'target', nodes, [
        intoTarget('gen'),
        intoTarget('upload'),
      ]),
    ).toHaveLength(3)
  })

  it('ignores a node that has produced nothing, and its own edges out', () => {
    expect(
      resolveAdditionalInput(undefined, 'target', nodes, [intoTarget('empty')]),
    ).toBeUndefined()
    expect(
      resolveAdditionalInput(undefined, 'target', nodes, [
        { source: 'target', target: 'gen' },
      ]),
    ).toBeUndefined()
  })

  it('counts an asset once when two nodes hold the same file', () => {
    expect(
      resolveAdditionalInput(
        undefined,
        'target',
        [...nodes, node('twin', 'assets/cat.png')],
        [intoTarget('upload'), intoTarget('twin')],
      ),
    ).toBe('assets/cat.png')
  })
})
