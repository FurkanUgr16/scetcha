import { createPolarCore } from '@polar-sh/sdk/2026-10'
import {
  createSubscriptions,
  listSubscriptions,
  revokeSubscriptions,
} from '@polar-sh/sdk/2026-10/services/subscriptions'

/**
 * The one Polar client — `createPolarCore`, not the old `new Polar({...})`
 * client with service properties: `@polar-sh/better-auth@2` imports only the
 * `/2026-10` entrypoint, and every call here has to go through that same dated
 * API version. Operations are standalone functions that take this core
 * (`createSubscriptions(polarClient)(...)`), which keeps unused endpoints out of
 * the bundle.
 *
 * `environment: 'sandbox'`: tokens, product IDs and prices do **not** cross
 * between sandbox and production. Flipping this means a new `POLAR_ACCESS_TOKEN`
 * *and* new `POLAR_*_SUB_ID`s, or every call fails.
 */
export const polarClient = createPolarCore({
  accessToken: process.env.POLAR_ACCESS_TOKEN!,
  environment: 'sandbox',
})

/**
 * The plans are Polar products — there is no plan table to keep in sync.
 *
 * **Declaration order is the product ranking**: {@link tierOf} reports the
 * highest tier a customer holds, so the cheapest plan has to come first.
 *
 * The free product carries the Credits benefit that grants the 200 credits, so
 * a new user needs a *subscription* to it rather than a manual top-up: Polar
 * credits the meter when the subscription period starts, and
 * `POST /subscriptions` accepts free products only (paid tiers always go
 * through checkout, where the payment method is collected).
 */
export const POLAR_TIERS = {
  free: process.env.POLAR_FREE_SUB_ID!,
  pro: process.env.POLAR_PRO_SUB_ID!,
  enterprise: process.env.POLAR_ENT_SUB_ID!,
} as const

export type Tier = keyof typeof POLAR_TIERS

/**
 * The Usage Meter the Credits benefits credit — i.e. the credit balance the app
 * spends on generations. Reading it is all this app does with it: billable usage
 * is ingested by whatever performs the metered action.
 */
export const POLAR_CREDITS_METER_ID = process.env.POLAR_METER_ID

/** Statuses that mean "this customer is on a plan right now". `paused`,
 * `canceled` and `unpaid` are not — their benefits are already gone. */
const HELD_STATUSES = ['active', 'trialing', 'past_due'] as const

/**
 * Which plan a customer is on, from the products of the subscriptions they hold.
 *
 * Takes product ids rather than SDK subscription objects so both shapes work:
 * `Subscription` from `subscriptions.list` and `CustomerStateSubscription` from
 * the customer state (whose `status` is a granted/disabled flag, not the
 * lifecycle status, so it cannot be filtered the same way).
 *
 * @param heldProductIds product ids of subscriptions that are active *already*.
 */
export function tierOf(heldProductIds: readonly string[]): Tier {
  let tier: Tier = 'free'
  // Later keys outrank earlier ones (see POLAR_TIERS), so the last match wins:
  // a customer who somehow holds two plans is treated as the better one.
  for (const [name, productId] of Object.entries(POLAR_TIERS)) {
    if (heldProductIds.includes(productId)) tier = name as Tier
  }
  return tier
}

/** The subscriptions that give this user a plan today. */
async function heldSubscriptions(externalCustomerId: string) {
  const { items } = await listSubscriptions(polarClient)({
    external_customer_id: externalCustomerId,
    status: [...HELD_STATUSES],
  })
  return items
}

/**
 * Put the user on the free tier. No order, no charge, no email — the product's
 * Credits benefit is what lands 200 credits on their meter.
 *
 * A no-op while the user holds *any* plan, which is what makes it safe to call
 * from the signup hook, from a webhook Polar may deliver more than once, and
 * right after a downgrade.
 */
export async function ensureFreeTier(externalCustomerId: string) {
  if ((await heldSubscriptions(externalCustomerId)).length > 0) {
    return null
  }
  return createSubscriptions(polarClient)({
    product_id: POLAR_TIERS.free,
    external_customer_id: externalCustomerId,
  })
}

/**
 * Drop the free plan because a paid one arrived: a customer is on exactly one
 * plan, so the 200 free credits do not stack on top of a paid tier (and Polar
 * revokes the free plan's benefits, including its credits, with it).
 */
export async function revokeFreeTier(externalCustomerId: string) {
  for (const subscription of await heldSubscriptions(externalCustomerId)) {
    if (subscription.product_id === POLAR_TIERS.free) {
      await revokeSubscriptions(polarClient)(subscription.id)
    }
  }
}

/**
 * Back to the free tier.
 *
 * `DELETE /subscriptions/{id}` is revoke-immediately and irreversible: the paid
 * benefits go now, not at `current_period_end`. That is the price of handing the
 * free tier back *today* — a period-end cancel would keep the paid plan (and its
 * credits) until the renewal date, and the free plan could not start until then.
 * Re-listing is deliberately avoided between the revoke and the free create: the
 * plan state this function needs is already in `held`, so there is no
 * read-after-write to race with Polar.
 */
export async function downgradeToFreeTier(externalCustomerId: string) {
  const held = await heldSubscriptions(externalCustomerId)
  const alreadyFree = held.some(
    (subscription) => subscription.product_id === POLAR_TIERS.free,
  )

  for (const subscription of held) {
    if (subscription.product_id !== POLAR_TIERS.free) {
      await revokeSubscriptions(polarClient)(subscription.id)
    }
  }

  if (alreadyFree) return null

  return createSubscriptions(polarClient)({
    product_id: POLAR_TIERS.free,
    external_customer_id: externalCustomerId,
  })
}
