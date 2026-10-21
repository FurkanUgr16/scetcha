import { queryOptions, useQuery } from '@tanstack/react-query'

import { DEFAULT_STALE_TIME } from '#/integrations/tanstack-query/root-provider'

import { getBillingState } from '../functions'

/**
 * Prefix-matchable keys: `invalidateQueries({ queryKey: billingKeys.all })`
 * covers the state below and anything billing that joins it later.
 */
export const billingKeys = {
  all: ['billing'] as const,
  state: () => [...billingKeys.all, 'state'] as const,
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
