import { useQuery } from '@tanstack/react-query'

import { billingStateOptions } from './use-billing'

/**
 * The signed-in user's plan, shaped for paywalls and pricing tables.
 *
 * - `tier` — which plan they are on, as the tier name (`free` / `pro` /
 *   `enterprise`). Those strings are exactly the plan slugs the checkout plugin
 *   registers in `#/lib/auth`, so a pricing table keys its cards on them and
 *   never has to know a Polar product id.
 * - `hasActiveSubscription` — the paywall answer: a **paid** plan. It cannot mean
 *   "any subscription", because everyone is subscribed to the free product from
 *   signup on (`ensureFreeTier` in `#/lib/polar`); that check would be `true` for
 *   every account and false only for a failed free grant.
 * - `isLoading` — `tier` is `'free'` while the first read is in flight, which is
 *   otherwise indistinguishable from "on the free plan". Gate the buttons on it
 *   so the first render cannot offer (or fire) the wrong plan.
 *
 * Reads the shared `billingStateOptions` entry instead of an endpoint of its own:
 * same query key as the credit badge, so one request and one `billingKeys.all`
 * invalidation refreshes both.
 */
export function useHasActiveSubscription() {
  const { data, isLoading } = useQuery(billingStateOptions)

  return {
    tier: data?.tier ?? 'free',
    hasActiveSubscription: (data?.tier ?? 'free') !== 'free',
    isLoading,
  }
}
