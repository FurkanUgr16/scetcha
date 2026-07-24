import { Button } from '#/components/ui/button'
import { PAGINATION } from '#/lib/pagination'

import { cn } from '#/lib/utils'
import {
  createFileRoute,
  Link,
  linkOptions,
  Outlet,
  useRouterState,
} from '@tanstack/react-router'
import { ChevronLeft, User, Wallet, type LucideIcon } from 'lucide-react'

export const Route = createFileRoute('/settings')({
  component: RouteComponent,
})

type sidebarNavItemProps = {
  items: Array<{
    title: string
    icon: LucideIcon
    to: string
  }>
}

const sidebarNavItems: sidebarNavItemProps['items'] = linkOptions([
  { title: 'Personal Info', icon: User, to: '/settings/user' },
  { title: 'Subscription & Billing', icon: Wallet, to: '/settings/billing' },
])

function RouteComponent() {
  const { location } = useRouterState()
  return (
    <div>
      <Button asChild variant={'link'} className="text-sidebar-foreground m-2">
        <Link
          search={{
            search: '',
            page: PAGINATION.DEFAULT_PAGE,
            pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
          }}
          to="/dashboard"
        >
          <ChevronLeft />
          Back to dashboard
        </Link>
      </Button>
      <div className="container max-w-6xl mx-auto p-10 space-y-8">
        <div className="space-y-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground">
              Manage your personal information and billing
            </p>
          </div>
        </div>

        <div className="flex  flex-col md:flex-row gap-12">
          <aside className="w-full md:w-64 space-y-1">
            {sidebarNavItems.map((item) => (
              <Button
                key={item.title}
                variant="ghost"
                asChild
                className={cn(
                  'w-full justify-start gap-3 px-3 py-6',
                  location.pathname === item.to
                    ? 'bg-secondary font-semibold'
                    : 'hover:bg-transparent hover:underline',
                )}
              >
                <Link to={item.to}>
                  <item.icon className="size-5" />
                  {item.title}
                </Link>
              </Button>
            ))}
          </aside>

          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
