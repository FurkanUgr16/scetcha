import { Button } from '#/components/ui/button'
import { PAGINATION } from '#/features/dashboard/project/params'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { IconChevronLeft } from '@tabler/icons-react'

export const Route = createFileRoute('/billing')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <Button
        className="m-4 text-sidebar-foreground"
        variant={'link'}
        render={
          <Link
            to="/dashboard"
            search={{
              page: PAGINATION.DEFAULT_PAGE,
              pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
              search: '',
            }}
          >
            <IconChevronLeft className="size-4" />
            Back to dashboard
          </Link>
        }
      />
      <Outlet />
    </>
  )
}
