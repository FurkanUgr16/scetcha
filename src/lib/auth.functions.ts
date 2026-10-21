import { redirect } from '@tanstack/react-router'
import { createMiddleware, createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'

import { auth } from '#/lib/auth'

/**
 * Server-side session access.
 *
 * `getRequestHeaders()` forwards the incoming `Cookie` header into Better Auth,
 * which is what makes SSR and server functions see the same session the browser
 * has. Every helper here runs on the server only — the client never gets the
 * implementation, just a proxy.
 *
 * Client components use `useSession()` from `#/lib/auth-client` instead.
 */
async function readSession() {
  const headers = getRequestHeaders()
  const session = await auth.api.getSession({ headers })
  return {
    session,
    headers,
  }
}

/**
 * Safe to place in route context or loader data.
 *
 * Deliberately drops `session.token` (a bearer token that grants API access)
 * and IP/user-agent tracking fields: anything a loader returns can end up
 * serialized into the SSR HTML, so only identity goes through here.
 *
 * Returns `null` when signed out — use for pages that may be anonymous.
 */
export const getSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const result = await readSession()

    if (!result?.session) {
      return null
    }

    return {
      user: result.session.user,
      session: {
        id: result.session.session.id,
        expiresAt: result.session.session.expiresAt,
        createdAt: result.session.session.createdAt,
        updatedAt: result.session.session.updatedAt,
      },
    }
  },
)

/**
 * Throws when signed out — use inside server functions that require a user.
 *
 * Returns Better Auth's full session (including `token`) because server code may
 * need it. Never return this object straight to the client.
 */
export const ensureSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const result = await readSession()

    if (!result?.session) {
      throw new Error('Unauthorized')
    }

    return result.session
  },
)

/**
 * Auth middleware for server functions (`sec-auth-middleware`).
 *
 * Add `.middleware([authMiddleware])` to any `createServerFn` instead of
 * re-checking the session in every handler. `context.user` is then guaranteed,
 * and the id always comes from the server-side session — never from client
 * input.
 *
 * ```ts
 * export const updateProfile = createServerFn({ method: 'POST' })
 *   .middleware([authMiddleware])
 *   .inputValidator(profileSchema)
 *   .handler(async ({ data, context }) => {
 *     // context.user.id — not data.userId
 *   })
 * ```
 */
export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const result = await readSession()

    if (!result?.session) {
      throw redirect({ to: '/login' })
    }

    return next({
      context: {
        user: result.session.user,
        session: result.session.session,
        headers: result.headers,
      },
    })
  },
)
