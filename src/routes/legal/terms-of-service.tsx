import { createFileRoute } from '@tanstack/react-router'
import { TermsOfService } from '#/features/landing-page/components/terms'

export const Route = createFileRoute('/legal/terms-of-service')({
  component: TermsOfService,
})
