import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { polar, checkout, portal, usage, webhooks } from '@polar-sh/better-auth'
import { polarClient } from './polar'

const FREE_SUB = process.env.POLAR_FREE_SUB_ID as string
const PRO_SUB = process.env.POLAR_PRO_SUB_ID as string
const ENTP_SUB = process.env.POLAR_ENT_SUB_ID as string

import { db } from '#/db'

/**
 * Better Auth instance — server only.
 *
 * Never import this from a component or from anything that reaches the client
 * bundle. On the client use `#/lib/auth-client` instead, and on the server
 * reach the database exclusively through `auth.api.*` / plugins.
 */
export const auth = betterAuth({
  appName: 'scetcha',

  // `BETTER_AUTH_URL` is the public origin of the app (used to build callback
  // and redirect URLs). `BETTER_AUTH_SECRET` signs tokens and cookies and must
  // be a stable 32+ char secret in every deployed environment.
  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
  // The `baseURL` origin is trusted automatically, so the ngrok tunnel URL needs
  // no entry of its own here — it arrives with `BETTER_AUTH_URL`. `localhost`
  // stays listed because `BETTER_AUTH_URL` points at the tunnel while the
  // browser is often still on `http://localhost:3000`, and that origin mismatch
  // is what Better Auth's CSRF/origin check answers with a 403.
  trustedOrigins: [process.env.BETTER_AUTH_URL!, 'http://localhost:3000'],
  secret: process.env.BETTER_AUTH_SECRET,

  // Drizzle ORM + Neon Postgres. `authSchema` maps Better Auth's models
  // (user / session / account / verification) onto the Drizzle tables.
  database: drizzleAdapter(db, {
    provider: 'pg',
  }),

  emailAndPassword: {
    enabled: true,
    // Require a minimum of 8 characters — tune to taste.
    minPasswordLength: 8,
    requireEmailVerification: false,
  },

  user: {
    // `/delete-user` answers 404 until this is on; the settings "Danger Zone"
    // calls it through `#/features/dashboard/settings/functions`.
    deleteUser: {
      enabled: true,
    },
  },

  session: {
    // Rolling sessions: every active session lives 7 days and is refreshed
    // when it is used.
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24, // refresh at most once per day
    // `0` switches Better Auth's session-freshness gate off. The Danger Zone
    // confirms an account deletion by retyping the email rather than the
    // password, and with the default (24h) that request would fail with "session
    // expired" for anyone signed in longer — a dead button. Endpoints that read
    // this gate here (`/delete-user`, `/list-sessions`, `/list-user-accounts`)
    // then trust a valid session alone; raising the bar again means asking for
    // the password in that form.
    freshAge: 0,
  },

  // Must stay last: it lets Better Auth set cookies through TanStack Start's
  // request/response instead of the raw `Set-Cookie` header.
  plugins: [
    polar({
      client: polarClient,
      createCustomerOnSignUp: true,
      use: [
        checkout(),
        portal(),
        usage(),
        webhooks({
          secret: process.env.POLAR_WEBHOOK_SECRET!,
          onCustomerCreated: async (payload) => {},
          onSubscriptionUpdated: async (payload) => {},
          onSubscriptionRevoked: async (payload) => {},
        }),
      ],
    }),
    tanstackStartCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
export type User = Session['user']
