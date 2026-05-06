import { SidebarInset, SidebarProvider } from '#/components/ui/sidebar'
import { AppHeader } from '#/features/dashboard/components/app-header'
import { AppSidebar } from '#/features/dashboard/components/app-sidebar'
import { useSuspenseProjects } from '#/features/dashboard/hooks/use-projects'
import { getSession } from '#/lib/auth.functions'
import {
  createFileRoute,
  Outlet,
  redirect,
  useParams,
} from '@tanstack/react-router'
import { Suspense } from 'react'
import { projectsQueryOptions } from '#/features/dashboard/hooks/use-projects'

export const Route = createFileRoute('/_dashboard')({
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
    await context.queryClient.ensureQueryData(projectsQueryOptions)
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { user } = Route.useRouteContext()
  const { data: projects } = useSuspenseProjects()
  const { projectId } = useParams({ strict: false })

  if (projectId) {
    return <Outlet />
  }

  return (
    <SidebarProvider>
      <AppSidebar projects={projects} user={user} />
      <SidebarInset>
        <AppHeader projectId={projectId} />
        <Suspense fallback={<p>Loading...</p>}>
          <main className="flex-1">
            <Outlet />
          </main>
        </Suspense>
      </SidebarInset>
    </SidebarProvider>
  )
}
