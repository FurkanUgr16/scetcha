import { describe, expect, it } from 'vitest'

// `POLAR_TIERS` reads these at import time, so they have to be set before the
// module below is loaded — hence the dynamic import instead of a static one.
process.env.POLAR_FREE_SUB_ID = 'prod_free'
process.env.POLAR_PRO_SUB_ID = 'prod_pro'
process.env.POLAR_ENT_SUB_ID = 'prod_enterprise'

const { tierOf } = await import('./polar')

describe('tierOf', () => {
  it('is free with nothing held', () => {
    expect(tierOf([])).toBe('free')
  })

  it('resolves each product to its own tier', () => {
    expect(tierOf(['prod_free'])).toBe('free')
    expect(tierOf(['prod_pro'])).toBe('pro')
    expect(tierOf(['prod_enterprise'])).toBe('enterprise')
  })

  // The upgrade webhook that drops the free plan and the one that grants it
  // after a revoke can arrive in either order, so two plans can be held at once
  // for a moment — the better one is what the user is paying for.
  it('reports the highest tier when two plans overlap', () => {
    expect(tierOf(['prod_free', 'prod_pro'])).toBe('pro')
    expect(tierOf(['prod_pro', 'prod_enterprise'])).toBe('enterprise')
    expect(tierOf(['prod_enterprise', 'prod_free'])).toBe('enterprise')
  })

  it('ignores products this app does not sell', () => {
    expect(tierOf(['prod_something_else'])).toBe('free')
  })
})
