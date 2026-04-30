import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { getSession } from '#/lib/auth.functions'
import { SidebarInset, SidebarProvider } from '#/components/ui/sidebar'
import { AppSidebar } from '#/features/dashboard/components/app-sidebar'
import { projectsQueryOptions } from '#/features/dashboard/queries'
import { useSuspenseQuery } from '@tanstack/react-query'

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
  loader: async ({ context }) => {
    context.queryClient.ensureQueryData(projectsQueryOptions)
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { user } = Route.useRouteContext()
  const { data: project } = useSuspenseQuery(projectsQueryOptions)

  return (
    <SidebarProvider>
      <AppSidebar project={project} user={user} />
      <SidebarInset>
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}
