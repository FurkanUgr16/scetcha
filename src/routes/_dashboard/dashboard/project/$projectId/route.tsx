import { SidebarInset, SidebarProvider } from '#/components/ui/sidebar'
import { AppHeader } from '#/features/dashboard/components/app-header'
import ProjectSidebar from '#/features/dashboard/components/project-sidebar'
import { createFileRoute, Outlet, useParams } from '@tanstack/react-router'
import { Suspense } from 'react'

export const Route = createFileRoute(
  '/_dashboard/dashboard/project/$projectId',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { projectId } = useParams({ strict: false })
  return (
    <SidebarProvider defaultOpen={false}>
      <ProjectSidebar />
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
