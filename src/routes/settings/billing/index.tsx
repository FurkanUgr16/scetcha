import { ActiveSubscription } from '#/features/dashboard/components/active-subs'
import { BuyCredits } from '#/features/dashboard/components/buy-credits'
import { createFileRoute } from '@tanstack/react-router'
import {
  subscriptionQueryOptions,
  useHasActiveSubscription,
} from '#/features/dashboard/hooks/use-subscription'
import { Suspense } from 'react'
import { Spinner } from '#/components/ui/spinner'
export const Route = createFileRoute('/settings/billing/')({
  component: RouteComponent,
  loader: async ({ context }) => {
    const { queryClient } = context
    await queryClient.ensureQueryData(subscriptionQueryOptions())
  },
})

function RouteComponent() {
  const { hasActiveSubscription, subscription, isLoading, isFree } =
    useHasActiveSubscription()

  if (isLoading) {
    return (
      <Spinner className=" flex itemitems-center justify-center h-full animate-spin" />
    )
  }

  return (
    <div className="space-y-8">
      <ActiveSubscription
        hasActiveSubscription={hasActiveSubscription}
        isFree={isFree}
        subscription={subscription}
      />

      <BuyCredits isFree={isFree} />
    </div>
  )
}
