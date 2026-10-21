import { describe, expect, it } from 'vitest'

import { orderAmount } from './order-history'

/**
 * What this pins is the *unit*, not the glyphs: Polar sends amounts in the
 * smallest currency unit, so 2400 must read as twenty-four of the currency and
 * never as two thousand four hundred. The exact string is left to `Intl` — it
 * follows the runtime locale, so the expectation is written with the same call
 * instead of being hardcoded to en-US.
 */
const format = (amount: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(
    amount,
  )

describe('orderAmount', () => {
  it('turns the smallest currency unit into the billed unit', () => {
    expect(orderAmount({ total_amount: 2400, currency: 'usd' })).toBe(
      format(24, 'USD'),
    )
    expect(orderAmount({ total_amount: 2400, currency: 'usd' })).not.toBe(
      format(2400, 'USD'),
    )
  })

  it('bills in the currency of the order, not a fixed one', () => {
    expect(orderAmount({ total_amount: 2400, currency: 'eur' })).toBe(
      format(24, 'EUR'),
    )
  })

  it('reads a free order as zero', () => {
    expect(orderAmount({ total_amount: 0, currency: 'usd' })).toBe(
      format(0, 'USD'),
    )
  })
})
