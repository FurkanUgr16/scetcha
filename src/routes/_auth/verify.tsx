import { createFileRoute } from '@tanstack/react-router'
import { InputOTPForm } from '@/features/auth/components/verify-login'

export const Route = createFileRoute('/_auth/verify')({
  component: RouteComponent,
})

function RouteComponent() {
  return <InputOTPForm />
}
