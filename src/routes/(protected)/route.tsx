import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { getSession } from '#/lib/auth.functions'
import { SidebarInset, SidebarProvider } from '#/components/ui/sidebar'
import { AppSidebar } from '#/features/dashboard/components/app-sidebar'
import { useSuspenseProjects } from '#/features/dashboard/hooks/use-projects'
import { Suspense } from 'react'

export const Route = createFileRoute('/(protected)')({
  beforeLoad: async ({ location }) => {
    const session = await getSession()

    if (!session) {
      throw redirect({
        to: '/login',

        search: { redirect: location.href },
      })
    }
    return { user: session.user }
  },

  component: RouteComponent,
})

function RouteComponent() {
  const { user } = Route.useRouteContext()
  const { data: projects } = useSuspenseProjects()

  return (
    <SidebarProvider>
      <AppSidebar projects={projects} user={user} />
      <SidebarInset>
        <Suspense fallback={<p>Loading...</p>}>
          <Outlet />
        </Suspense>
      </SidebarInset>
    </SidebarProvider>
  )
}
