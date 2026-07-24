import { Button } from '#/components/ui/button'
import { PAGINATION } from '#/lib/pagination'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'

export const Route = createFileRoute('/pricing')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <Button className="m-4 text-sidebar-foreground" asChild variant={'link'}>
        <Link
          to="/dashboard"
          search={{
            page: PAGINATION.DEFAULT_PAGE,
            pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
            search: '',
          }}
        >
          <ChevronLeft className="size-4" />
          Back to dashboard
        </Link>
      </Button>
      <Outlet />
    </>
  )
}
