import { createFileRoute } from '@tanstack/react-router'

import { ActiveSubscription } from '#/features/billing/components/active-subscription'

export const Route = createFileRoute('/_dashboard/settings/price')({
  component: ActiveSubscription,
})
