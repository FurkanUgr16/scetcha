import { createAuthClient } from 'better-auth/react'

/**
 * Better Auth client — safe on the client and in SSR.
 *
 * Same-origin by default: requests go to the handler mounted at
 * `src/routes/api/auth/$.ts`. Only set `baseURL` when the auth API is hosted on
 * a different origin (and enable CORS on the Better Auth instance if you do).
 *
 * `getSession` is intentionally not re-exported from here — the server-side one
 * lives in `#/lib/auth.functions`. Reach it as `authClient.getSession()` if you
 * need an imperative refetch on the client.
 */
export const authClient = createAuthClient({
  /**
   * Same-origin by default, so the same bundle works on localhost and in
   * production: Better Auth resolves `<current origin>/api/auth` itself. A
   * hardcoded `http://localhost:3000` here would ship to production and make the
   * browser call back into the developer's machine.
   *
   * Set `VITE_BETTER_AUTH_URL` only when the auth API lives on another origin —
   * and list that origin in `trustedOrigins` in `#/lib/auth` if you do.
   */
  baseURL: import.meta.env.VITE_BETTER_AUTH_URL,
})

export const { signIn, signUp, signOut, useSession } = authClient
