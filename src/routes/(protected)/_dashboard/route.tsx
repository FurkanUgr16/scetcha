import { AppHeader } from '#/features/dashboard/components/app-header'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/(protected)/_dashboard')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
    </>
  )
}
