import {
  createFileRoute,
  linkOptions,
  Link,
  useRouterState,
  Outlet,
} from '@tanstack/react-router'
import {
  type TablerIcon,
  IconUserCircle,
  IconWallet,
  IconChevronLeft,
} from '@tabler/icons-react'
import { Button } from '#/components/ui/button'
import { PAGINATION } from '#/features/dashboard/project/params'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/_dashboard/settings')({
  component: RouteComponent,
})

type sidebarNavItemProps = {
  items: Array<{
    title: string
    icon: TablerIcon
    to: string
  }>
}

const sidebarNavItems: sidebarNavItemProps['items'] = linkOptions([
  {
    title: 'Personal Info',
    icon: IconUserCircle,
    to: '/settings/user',
  },
  {
    title: 'Subscription & Billing',
    icon: IconWallet,
    to: '/settings/price',
  },
])

function RouteComponent() {
  const { location } = useRouterState()
  return (
    // The dashboard shell is one viewport tall and scrolls nowhere
    // (`h-svh overflow-hidden` in `#/routes/_dashboard/route.tsx`), so a route
    // that grows past it — settings does, with the danger zone at the bottom —
    // has to own its scroll area. Same contract the project grid follows.
    <div className="h-full overflow-y-auto">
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
                className={cn(
                  'w-full f justify-start gap-3 px-3 py-6',
                  location.pathname === item.to
                    ? 'bg-secondary font-semibold'
                    : 'hover:bg-transparent hover:underline',
                )}
              >
                <Link
                  preload={'render'}
                  className="flex items-center gap-2"
                  to={item.to}
                >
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
