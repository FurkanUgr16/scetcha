import { SidebarInset, SidebarProvider } from '#/components/ui/sidebar'

import { createFileRoute, Outlet } from '@tanstack/react-router'
import { Suspense } from 'react'

export const Route = createFileRoute(
  '/_dashboard/dashboard/project/$projectId',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <SidebarProvider>
      <SidebarInset>
        <Suspense fallback={<p>Loading...</p>}>
          <main className="flex-1">
            <Outlet />
          </main>
        </Suspense>
      </SidebarInset>
    </SidebarProvider>
  )
}
