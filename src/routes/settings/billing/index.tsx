import { ActiveSubscription } from '#/features/dashboard/components/active-subs'
import { BuyCredits } from '#/features/dashboard/components/buy-credits'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/settings/billing/')({
  component: RouteComponent,
})

// TODO: subs and billing management

function RouteComponent() {
  return (
    <div className="space-y-8">
      <ActiveSubscription />

      <BuyCredits />
    </div>
  )
}
