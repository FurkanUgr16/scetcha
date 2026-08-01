import { createFileRoute } from '@tanstack/react-router'
import { ResetPasswordForm } from '#/features/auth/components/reset-password-form'
import z from 'zod'

const resetPasswordSchema = z.object({
  token: z.string(),
})

export const Route = createFileRoute('/_auth/reset-password')({
  validateSearch: resetPasswordSchema,
  component: RouteComponent,
})

function RouteComponent() {
  const { token } = Route.useSearch()
  return <ResetPasswordForm token={token} />
}
