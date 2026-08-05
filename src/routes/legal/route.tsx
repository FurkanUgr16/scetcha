import { createFileRoute, Outlet, Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ChevronLeft } from 'lucide-react'

export const Route = createFileRoute('/legal')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <Button className="m-4 text-sidebar-foreground" asChild variant={'link'}>
        <Link to="/">
          <ChevronLeft className="size-4" />
          Back to Home
        </Link>
      </Button>
      <Outlet />
    </>
  )
}
