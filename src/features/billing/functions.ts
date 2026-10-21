import { createServerFn } from '@tanstack/react-start'
import { getStateExternalCustomers } from '@polar-sh/sdk/2026-10/services/customers'

import { authMiddleware } from '#/lib/auth.functions'
import {
  POLAR_CREDITS_METER_ID,
  downgradeToFreeTier,
  polarClient,
  tierOf,
} from '#/lib/polar'

/**
 * Billing actions for the signed-in user.
 *
 * Polar is the whole billing store — plans are products, the plan a user is on
 * is their subscription, credits are a meter balance — so nothing here reads or
 * writes the app database. There is no local `subscriptions` table to drift out
 * of sync with what the customer sees in the portal.
 *
 * Upgrading is deliberately absent: `authClient.checkout({ slug: 'pro' })`
 * (client) already posts to the checkout endpoint configured in `#/lib/auth`,
 * which carries the authenticated user into the Polar checkout as the customer.
 * A wrapper here would only re-send the same request.
 */

/**
 * The plan and the credit balance to show the user.
 *
 * One Polar call: the customer state is the endpoint that returns the active
 * subscriptions, the granted benefits and the meter balances together, which is
 * also why no tier is cached on the `user` row.
 */
export const getBillingState = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const state = await getStateExternalCustomers(polarClient)(context.user.id)
    const credits = state.active_meters.find(
      (meter) => meter.meter_id === POLAR_CREDITS_METER_ID,
    )

    return {
      tier: tierOf(state.active_subscriptions.map((sub) => sub.product_id)),
      // 0 rather than `null`: a customer with no Credits benefit granted simply
      // has no meter, and "nothing left" is the only thing the UI can do with it.
      credits: credits?.balance ?? 0,
    }
  })

/**
 * Back to the free tier — paid benefits revoked immediately, free plan (and its
 * 200 credits) granted again from today. See `downgradeToFreeTier` for why that
 * is a revoke and not a cancel at period end, and note it is irreversible: the
 * paid subscription is gone, not paused, so the UI asks first.
 *
 * Idempotent — a user who is already free just stays free.
 */
export const downgradeToFree = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await downgradeToFreeTier(context.user.id)
  })
