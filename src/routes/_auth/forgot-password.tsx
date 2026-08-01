import { createFileRoute } from '@tanstack/react-router'
import { ForgotPassworForm } from '#/features/auth/components/forgot-password-form'

export const Route = createFileRoute('/_auth/forgot-password')({
  component: RouteComponent,
})

function RouteComponent() {
  return <ForgotPassworForm />
}
