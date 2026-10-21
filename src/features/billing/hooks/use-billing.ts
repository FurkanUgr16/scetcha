import { queryOptions, useQuery } from '@tanstack/react-query'

import { DEFAULT_STALE_TIME } from '#/integrations/tanstack-query/root-provider'
import { authClient } from '#/lib/auth-client'

import { getBillingState } from '../functions'

/**
 * Prefix-matchable keys: `invalidateQueries({ queryKey: billingKeys.all })`
 * covers the state below and anything billing that joins it later.
 */
export const billingKeys = {
  all: ['billing'] as const,
  state: () => [...billingKeys.all, 'state'] as const,
  orders: () => [...billingKeys.all, 'orders'] as const,
}

/**
 * Plan + credit balance of the signed-in user, read straight from Polar.
 *
 * Cached like any other read rather than pushed into the session: the balance
 * changes with usage, so a cache entry with a normal `staleTime` is what the UI
 * wants, while the session stays identity-only (`#/lib/auth.functions`).
 *
 * `shortcut: nothing invalidates this after a run yet, so a spend shows up on the
 * next refetch (stale + remount/focus). Add
 * `queryClient.invalidateQueries({ queryKey: billingKeys.all })` to the run
 * completion path once usage is ingested into Polar.
 */
export const billingStateOptions = queryOptions({
  queryKey: billingKeys.state(),
  queryFn: () => getBillingState(),
  staleTime: DEFAULT_STALE_TIME,
})

export function useBillingState() {
  return useQuery(billingStateOptions)
}

/**
 * The signed-in customer's last 10 payments — the initial charge of each
 * subscription plus every renewal (Polar writes an order per billing cycle).
 *
 * `authClient.customer.orders.list` is the better-auth portal plugin's own
 * action over the Polar *customer portal* API, so it is scoped to the customer
 * behind the session: no customer id travels from the client, and unlike
 * `listOrders(polarClient)` it needs no merchant token in the request path.
 *
 * `limit` is the only filter worth passing — the endpoint defaults to 10 too,
 * and its default sort is `-created_at`, so page 1 *is* the ten most recent
 * orders. (`sorting` is not even in the plugin's query schema.)
 */
export const billingOrdersOptions = queryOptions({
  queryKey: billingKeys.orders(),
  queryFn: async () => {
    // better-fetch: a failed call resolves to `{ error }`, it does not throw —
    // and React Query only reaches its error state on a throw.
    const { data, error } = await authClient.customer.orders.list({
      query: { limit: 10 },
    })
    if (error) throw new Error(error.message)
    return data
  },
  staleTime: DEFAULT_STALE_TIME,
})

export function useBillingOrders() {
  return useQuery(billingOrdersOptions)
}
