import { createFileRoute } from '@tanstack/react-router'
import { Pricing } from '#/features/billing/components/pricing-card'

export const Route = createFileRoute('/billing/')({
  component: Pricing,
})
