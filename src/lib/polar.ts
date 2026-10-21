import { createPolarCore } from '@polar-sh/sdk/2026-10'
import { getStateExternalCustomers } from '@polar-sh/sdk/2026-10/services/customers'
import { ingestEvents } from '@polar-sh/sdk/2026-10/services/events'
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
 * spends on generations. The balance is Polar's, not a column here: it is read off
 * the customer state ({@link creditBalanceOf}) and moved by the usage events
 * {@link ingestCredits} ingests onto this meter.
 */
export const POLAR_CREDITS_METER_ID = process.env.POLAR_METER_ID

/**
 * The event the Credits meter above is built from.
 *
 * Both names are Polar-side configuration, read off `GET /v1/meters/{id}`: the
 * meter filters `name == "scetcha_api_call"` and aggregates `sum(credits)`.
 * An event under any other name, or with the amount under any other metadata key,
 * is stored happily and matches nothing — the balance simply never moves, so a
 * generation looks free rather than mis-billed.
 */
const CREDITS_EVENT_NAME = 'scetcha_api_call'
const CREDITS_AMOUNT_KEY = 'credits'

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

/**
 * Credits left on the meter, out of the meter balances of a customer state.
 *
 * 0 rather than `null` when the Credits benefit was never granted — a customer
 * with no meter has nothing to spend, which is the only thing a caller can do
 * with it.
 *
 * The balance is `credited_units - consumed_units` (Polar's own definition), so it
 * is **negative** once usage passed the granted credits: Polar never blocks usage,
 * it only stops crediting. Callers that decide whether to spend clamp with
 * `Math.max(0, …)`; the billing UI prints the raw number, an overdraft being a
 * fact worth showing.
 */
export function creditBalanceOf(
  meters: ReadonlyArray<{ meter_id: string; balance: number }>,
): number {
  return (
    meters.find((meter) => meter.meter_id === POLAR_CREDITS_METER_ID)
      ?.balance ?? 0
  )
}

/**
 * What the user has to spend right now, straight from Polar.
 *
 * Read per run rather than cached: the balance is spent by the run itself, and the
 * plan's monthly credits land on the same meter, so any cached copy is a number
 * the app would then refuse (or allow) a generation over.
 */
export async function creditBalance(
  externalCustomerId: string,
): Promise<number> {
  const state = await getStateExternalCustomers(polarClient)(externalCustomerId)
  return creditBalanceOf(state.active_meters)
}

/**
 * One billable action as the event the Credits meter sums.
 *
 * Separate from {@link ingestCredits} because this is the whole integration
 * contract — the name, the metadata key and the dedup id — and the thing worth
 * pinning in a test without calling Polar.
 */
export function creditEvent({
  externalCustomerId,
  credits,
  idempotencyKey,
  metadata,
}: {
  externalCustomerId: string
  credits: number
  /** Polar's own dedup key. The same `external_id` is stored once. */
  idempotencyKey: string
  metadata?: Record<string, string | number | boolean>
}) {
  return {
    name: CREDITS_EVENT_NAME,
    external_customer_id: externalCustomerId,
    external_id: idempotencyKey,
    metadata: { [CREDITS_AMOUNT_KEY]: credits, ...metadata },
  }
}

/**
 * Charge one completed action by ingesting its usage onto the Credits meter.
 *
 * Ingestion is the deduction: Polar deducts the metered event from the customer's
 * credited balance, so there is no separate "spend credits" call and nothing here
 * writes a balance of its own. It is also the only place that can make the charge
 * happen once — a Trigger.dev retry runs `run()` again from the top, so the
 * `idempotencyKey` (see {@link creditEvent}) is what turns that replay into
 * `{ inserted: 0, duplicates: 1 }` instead of a second charge.
 *
 * Throws with the call, on purpose: a completed generation whose usage never
 * landed is money the app spent and never billed for, which is worse than a failed
 * node. `credits` is fractional on purpose too (1 credit = 1 cent) — the meter
 * sums `3.36 + 0.5` as `3.86`.
 */
export async function ingestCredits(
  event: Parameters<typeof creditEvent>[0],
): Promise<void> {
  if (!(event.credits > 0)) {
    throw new Error(
      `ingestCredits: ${event.credits} is not a positive credit amount`,
    )
  }

  await ingestEvents(polarClient)({ events: [creditEvent(event)] })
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
