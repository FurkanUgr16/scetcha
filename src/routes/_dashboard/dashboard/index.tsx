import { ModeToggle } from '#/components/mode-toggle'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_dashboard/dashboard/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex items-center gap-2 justify-between">
      Hello "/_dashboard/dashboard/"!
      <ModeToggle />
    </div>
  )
}
