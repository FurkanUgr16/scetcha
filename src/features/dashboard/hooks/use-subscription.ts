import { authClient } from '#/lib/auth-client'
import { queryOptions, useQuery } from '@tanstack/react-query'

export const subscriptionQueryOptions = (enabled: boolean) =>
  queryOptions({
    queryKey: ['subscription'],
    queryFn: async () => {
      const { data } = await authClient.customer.state()
      return data
    },
    enabled,
    retry: false,
  })

export const useSubscription = () => {
  const { data: session, isPending } = authClient.useSession()
  const enabled = !!session && !isPending
  return useQuery(subscriptionQueryOptions(enabled))
}

export const useHasActiveSubscription = () => {
  const { data: customerState, isLoading, ...rest } = useSubscription()

  const subscription = customerState?.activeSubscriptions?.[0]

  const isFree =
    subscription?.productId === 'e72ea33c-6d64-4847-a2e8-62b30a1d0222'

  const hasActiveSubscription =
    customerState?.activeSubscriptions &&
    customerState.activeSubscriptions.length > 0

  return {
    hasActiveSubscription,
    subscription,
    isFree,
    isLoading,
    ...rest,
  }
}
