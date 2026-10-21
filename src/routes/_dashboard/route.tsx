import {
  Outlet,
  createFileRoute,
  redirect,
  useMatch,
} from '@tanstack/react-router'

import { SidebarInset, SidebarProvider } from '#/components/ui/sidebar'
import { AppSidebar } from '#/features/dashboard/components/app-sidebar'
import { getSession } from '#/lib/auth.functions'
import { Suspense, useEffect, useState } from 'react'

export const Route = createFileRoute('/_dashboard')({
  beforeLoad: async ({ location }) => {
    const session = await getSession()

    if (!session) {
      throw redirect({
        to: '/login',
        replace: true,
        search: { redirect: location.href },
      })
    }

    return { user: session.user, session: session.session }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { user } = Route.useRouteContext()

  /**
   * A project board wants every pixel it can get, so on `/dashboard/project/$projectId`
   * the sidebar defaults to collapsed and the canvas keeps the full width.
   *
   * `useMatch` + `shouldThrow: false` is the router's own way of asking "is that
   * route active?": it answers `undefined` everywhere else, and it answers the
   * same way during SSR (the match store is committed before the shell renders)
   * as on the first client render — so a direct visit or a reload is already
   * collapsed instead of flashing open-then-shut (`ssr-hydration-safety`).
   * `from` is the route *id* (`FileRoutesById` in `routeTree.gen.ts`), not the
   * URL: `useMatch` reads the match store by it and never resolves a path.
   */
  const projectPathname = useMatch({
    from: '/_dashboard/dashboard/project/$projectId/',
    shouldThrow: false,
    select: (match) => match.pathname,
  })
  const onProject = projectPathname !== undefined

  const [open, setOpen] = useState(!onProject)

  /**
   * `useState` only covers the first render. Clicking into a board from the
   * project grid never remounts this component, so the collapse that the URL
   * implies has to be applied here. Moving the other way is deliberately a
   * no-op: a sidebar the user expanded by hand stays expanded when they leave.
   */
  useEffect(() => {
    if (onProject) setOpen(false)
  }, [onProject, setOpen])

  /**
   * The shell is exactly one viewport tall (`h-svh`, where the stock wrapper is
   * only `min-h-svh`) and scrolls nowhere: a route that needs to scroll owns its
   * own scroll area (the board's inspector, the project grid). `h-full` on a
   * route only resolves because every ancestor down to `main` has a definite
   * height, and `min-h-0` on `main` is what stops a long page from growing the
   * shell past the screen.
   */
  return (
    <SidebarProvider
      open={open}
      onOpenChange={setOpen}
      className="h-svh overflow-hidden"
    >
      <AppSidebar user={user} />
      <SidebarInset>
        <Suspense fallback={<p>Loading...</p>}>
          <main className="min-h-0 flex-1">
            <Outlet />
          </main>
        </Suspense>
      </SidebarInset>
    </SidebarProvider>
  )
}
