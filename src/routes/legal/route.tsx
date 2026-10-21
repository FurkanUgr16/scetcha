import { createFileRoute, Link, Outlet } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import { IconChevronLeft } from '@tabler/icons-react'

export const Route = createFileRoute('/legal')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <Button
        className="m-4 text-sidebar-foreground"
        variant={'link'}
        render={
          <Link to="/">
            <IconChevronLeft className="size-4" />
            Back to Home
          </Link>
        }
      />

      <Outlet />
    </>
  )
}
