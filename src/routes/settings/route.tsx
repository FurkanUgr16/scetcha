import { Button } from '#/components/ui/button'
import { Spinner } from '#/components/ui/spinner'
import { cn } from '#/lib/utils'
import {
  createFileRoute,
  Link,
  linkOptions,
  Outlet,
  useRouterState,
} from '@tanstack/react-router'
import {
  ChevronLeft,
  Link2,
  Mail,
  Settings2,
  User,
  type LucideIcon,
} from 'lucide-react'
import { Suspense } from 'react'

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
  { title: 'Contact', icon: Mail, to: '/settings' },
  { title: 'Social Links', icon: Link2, to: '/settings' },
  { title: 'Preferences', icon: Settings2, to: '/settings' },
])

function RouteComponent() {
  const { location } = useRouterState()
  return (
    <div className="container max-w-6xl mx-auto p-10 space-y-8">
      <Button
        asChild
        variant={'link'}
        className="text-sidebar-foreground absolute left-4 top-4"
      >
        <Link to="/dashboard">
          <ChevronLeft />
          Back to dashboard
        </Link>
      </Button>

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
  )
}
