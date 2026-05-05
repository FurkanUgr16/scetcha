import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/bugreport/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/bugreport"!</div>
}
