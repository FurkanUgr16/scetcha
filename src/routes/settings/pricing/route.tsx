import { Button } from '#/components/ui/button'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'

export const Route = createFileRoute('/settings/pricing')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <Button className="m-4 text-sidebar-foreground" asChild variant={'link'}>
        <Link to="/dashboard">
          <ChevronLeft className="size-4" />
          Back to dashboard
        </Link>
      </Button>
      <Outlet />
    </>
  )
}
