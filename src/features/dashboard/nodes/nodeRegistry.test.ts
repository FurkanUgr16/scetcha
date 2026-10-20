import { describe, expect, it } from 'vitest'
import { supportedModels } from '../models/index'
import { modelsForNode, nodeRegistry } from './nodeRegistry'

describe('modelsForNode', () => {
  it('reads both halves of the node type, dashes in the provider included', () => {
    expect(modelsForNode('image-black-forest-labs').map((m) => m.id)).toEqual([
      'black-forest-labs/flux-3-image',
    ])
    // A tool node names no model, so it offers none.
    expect(modelsForNode('image-node')).toEqual([])
  })

  it('offers the model each node starts with', () => {
    for (const defs of Object.values(nodeRegistry)) {
      for (const def of defs) {
        if (!('modelId' in def)) continue
        expect(modelsForNode(def.type).map((m) => m.id)).toContain(def.modelId)
      }
    }
  })

  it('offers every supported model to some node', () => {
    const offered = new Set(
      Object.values(nodeRegistry).flatMap((defs) =>
        defs.flatMap((def) => modelsForNode(def.type).map((m) => m.id)),
      ),
    )

    for (const model of supportedModels) {
      expect(offered.has(model.id)).toBe(true)
    }
  })
})
