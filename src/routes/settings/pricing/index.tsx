import Pricing from '#/components/pricing'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/settings/pricing/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Pricing />
}
