import { createFileRoute } from '@tanstack/react-router'
import { Contact } from '#/features/landing-page/components/contact'
export const Route = createFileRoute('/legal/contact')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Contact />
}
