import { createFileRoute } from '@tanstack/react-router'
import { PrivacyPolicy } from '#/features/landing-page/components/privacy'

export const Route = createFileRoute('/legal/privacy-policy')({
  component: PrivacyPolicy,
})
