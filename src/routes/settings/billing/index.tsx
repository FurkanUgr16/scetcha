import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/settings/billing/')({
  component: RouteComponent,
})

// TODO: subs and billing management

function RouteComponent() {
  return <div>Hello "/settings/billing/"!</div>
}
