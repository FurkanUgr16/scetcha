import { createFileRoute } from '@tanstack/react-router'
import { VerifyPage } from '@/features/auth/components/verify-login'
import z from 'zod'

const emailSchema = z.object({
  email: z.email(),
})

export const Route = createFileRoute('/_auth/verify')({
  component: RouteComponent,
  validateSearch: emailSchema,
})

function RouteComponent() {
  const { email } = Route.useSearch()

  return <VerifyPage email={email} />
}
