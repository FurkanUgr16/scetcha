import { createServerFn } from '@tanstack/react-start'
import { getStateExternalCustomers } from '@polar-sh/sdk/2026-10/services/customers'

import { authMiddleware } from '#/lib/auth.functions'
import {
  POLAR_CREDITS_METER_ID,
  POLAR_TIERS,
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
 * The plan, its dates, and the credit balance to show the user.
 *
 * One Polar call: the customer state is the endpoint that returns the active
 * subscriptions, the granted benefits and the meter balances together, which is
 * also why no tier is cached on the `user` row. The renewal date comes from the
 * same response for the same reason — a card that had to ask `subscriptions.list`
 * for it would be a second request (and a second cache entry to invalidate).
 */
export const getBillingState = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const state = await getStateExternalCustomers(polarClient)(context.user.id)
    const credits = state.active_meters.find(
      (meter) => meter.meter_id === POLAR_CREDITS_METER_ID,
    )
    const held = state.active_subscriptions.map((sub) => sub.product_id)
    const tier = tierOf(held)
    // The subscription that produced the tier — `tierOf` ranks by product id, so
    // this is the period the user is actually in. `undefined` when they hold no
    // subscription at all (the free grant from `ensureFreeTier` failed), which is
    // a different fact from "on the free plan": dropping it to `null` below is
    // what lets the billing card say the plan could not be read instead of
    // offering a free plan, renewal date and all, to a customer who has nothing.
    const plan = state.active_subscriptions.find(
      (subscription) => subscription.product_id === POLAR_TIERS[tier],
    )

    return {
      // The tier name, not the product id: it is the same string the checkout
      // plugin registers as the plan slug (`#/lib/auth`), so the UI can match a
      // plan card without keeping Polar product ids in the client bundle.
      tier,
      // 0 rather than `null`: a customer with no Credits benefit granted simply
      // has no meter, and "nothing left" is the only thing the UI can do with it.
      credits: credits?.balance ?? 0,
      // ISO strings, not formatted dates: the UI owns the locale, and the DTO is
      // ours rather than the SDK's snake_case models, so no Polar type has to
      // reach the client bundle for the card to render a date.
      subscription: plan
        ? {
            renewsAt: plan.current_period_end,
            endsAt: plan.ends_at,
            cancelAtPeriodEnd: plan.cancel_at_period_end,
          }
        : null,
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
