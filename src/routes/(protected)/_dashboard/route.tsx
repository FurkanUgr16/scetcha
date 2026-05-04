import { AppHeader } from '#/features/dashboard/components/app-header'
import { createFileRoute, Outlet, useParams } from '@tanstack/react-router'
import { Suspense } from 'react'

export const Route = createFileRoute('/(protected)/_dashboard')({
  component: RouteComponent,
})

function RouteComponent() {
  const { projectId } = useParams({ strict: false })
  return (
    <>
      <AppHeader projectId={projectId} />
      <main className="flex-1">
        <Suspense fallback={<p>Loading...</p>}>
          <Outlet />
        </Suspense>
      </main>
    </>
  )
}
