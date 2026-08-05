import { createFileRoute } from '@tanstack/react-router'
import { PrivacyPolicy } from '#/features/landing-page/components/privacy-policy'

export const Route = createFileRoute('/legal/privacy-policy')({
  component: RouteComponent,
})

function RouteComponent() {
  return <PrivacyPolicy />
}
