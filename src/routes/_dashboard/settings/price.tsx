import { createFileRoute } from '@tanstack/react-router'

import { ActiveSubscription } from '#/features/billing/components/active-subscription'
import { OrderHistory } from '#/features/billing/components/order-history'

export const Route = createFileRoute('/_dashboard/settings/price')({
  component: RouteComponent,
})

/** Settings → Subscription & Billing: the plan today, then what was paid. */
function RouteComponent() {
  return (
    <div className="space-y-6">
      <ActiveSubscription />
      <OrderHistory />
    </div>
  )
}
