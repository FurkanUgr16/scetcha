import { describe, expect, it } from 'vitest'

// `POLAR_TIERS` reads these at import time, so they have to be set before the
// module below is loaded — hence the dynamic import instead of a static one.
process.env.POLAR_FREE_SUB_ID = 'prod_free'
process.env.POLAR_PRO_SUB_ID = 'prod_pro'
process.env.POLAR_ENT_SUB_ID = 'prod_enterprise'
process.env.POLAR_METER_ID = 'meter_credits'

const { tierOf, creditBalanceOf, creditEvent, ingestCredits } =
  await import('./polar')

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

// The meter is Polar-side configuration, so the shape of what is sent to it is the
// whole integration: an event with another name, or the amount under another key,
// is accepted by Polar and matches nothing. These pin it rather than a live call.
describe('creditBalanceOf', () => {
  const meter = (balance: number) => ({
    meter_id: 'meter_credits',
    balance,
  })

  it('is the credits meter’s balance, and 0 with no Credits benefit granted', () => {
    expect(creditBalanceOf([meter(180.5)])).toBe(180.5)
    expect(creditBalanceOf([])).toBe(0)
    expect(
      creditBalanceOf([{ meter_id: 'meter_something_else', balance: 9 }]),
    ).toBe(0)
  })

  // Polar never blocks usage, so a spent-past-the-grant balance is negative and the
  // app is the only thing that stops the next generation.
  it('passes an overdraft through as the negative number it is', () => {
    expect(creditBalanceOf([meter(-3.86)])).toBe(-3.86)
    expect(Math.max(0, creditBalanceOf([meter(-3.86)]))).toBe(0)
  })
})

describe('creditEvent', () => {
  it('is the event the Scetcha Credits meter sums', () => {
    expect(
      creditEvent({
        externalCustomerId: 'usr_1',
        credits: 3.36,
        idempotencyKey: 'run_1:n_2',
        metadata: { nodeId: 'n_2', model: 'google/nano-banana' },
      }),
    ).toEqual({
      name: 'scetcha_api_call',
      external_customer_id: 'usr_1',
      external_id: 'run_1:n_2',
      metadata: {
        credits: 3.36,
        nodeId: 'n_2',
        model: 'google/nano-banana',
      },
    })
  })

  it('keeps the run id and the node id as the dedup key', () => {
    // The run id is stable across every attempt of a run, so replaying a node on a
    // retry sends the same key and Polar stores it once.
    const key = (nodeId: string) =>
      creditEvent({
        externalCustomerId: 'usr_1',
        credits: 1,
        idempotencyKey: `run_1:${nodeId}`,
      }).external_id

    expect(key('n_2')).toBe('run_1:n_2')
    expect(key('n_2')).not.toBe(key('n_3'))
  })

  it('never ingests a charge that is not a charge', async () => {
    // A 0-credit event would be an event that matches the meter and bills nothing;
    // better to fail the node that tried to send one.
    for (const credits of [0, -1, Number.NaN]) {
      await expect(
        ingestCredits({
          externalCustomerId: 'usr_1',
          credits,
          idempotencyKey: 'run_1:n_2',
        }),
      ).rejects.toThrow(/positive credit amount/)
    }
  })
})
