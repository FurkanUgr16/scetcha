import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

import { ModeToggle } from '#/components/mode-toggle'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '#/components/ui/sidebar'
import { AppSidebar } from '#/features/dashboard/components/app-sidebar'
import { getSession } from '#/lib/auth.functions'

/**
 * Every route under `/_dashboard` requires a signed-in session.
 *
 * `beforeLoad` runs serially before any child loader, so an anonymous visitor
 * never gets far enough to trigger a data fetch — and because this is the
 * layout route, children (`/dashboard`, and anything added under it later) are
 * protected without repeating the check.
 *
 * `getSession` is a `createServerFn({ method: 'GET' })`, so this file stays
 * isomorphic: the cookie is only read on the server, and what comes back is the
 * sanitized `{ user, session }` (Better Auth's `session.token` is dropped
 * inside `#/lib/auth.functions`), which is safe to put in context and serialize
 * into the SSR payload.
 *
 * A thrown `redirect()` short-circuits the route and its children. `replace`
 * keeps the bounced URL out of history — Back should not land on a route that
 * immediately bounces again.
 */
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

    // Names match both `authMiddleware`'s server-function context and the `/`
    // route's context, so `context.user` means the same thing everywhere.
    return { user: session.user, session: session.session }
  },
  component: RouteComponent,
})

/**
 * App shell for every signed-in route.
 *
 * `SidebarProvider` has to sit above both the sidebar and the inset it resizes,
 * so it lives here in the layout rather than inside `AppSidebar`. It persists
 * collapsed/expanded state in the `sidebar_state` cookie and binds Cmd/Ctrl+B.
 *
 * `user` comes from this route's `beforeLoad` context — already fetched for the
 * auth check, so the sidebar footer costs no extra request.
 */
function RouteComponent() {
  const { user } = Route.useRouteContext()

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-2">
          {/* Reachable on mobile too, where the sidebar renders inside a Sheet. */}
          <SidebarTrigger />
          {/* `ms-auto` (logical, so RTL flips with the document) pushes the
              toggle to the far end of the header. */}
          <ModeToggle size="icon-sm" className="ms-auto" />
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
