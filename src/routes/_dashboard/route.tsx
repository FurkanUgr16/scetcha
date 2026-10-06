import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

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

function RouteComponent() {
  return <Outlet />
}
