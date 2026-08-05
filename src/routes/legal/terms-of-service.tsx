import { createFileRoute } from '@tanstack/react-router'
import { TermsOfService } from '#/features/landing-page/components/terms-of-service'

export const Route = createFileRoute('/legal/terms-of-service')({
  component: RouteComponent,
})

function RouteComponent() {
  return <TermsOfService />
}
