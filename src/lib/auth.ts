import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { polar, checkout, portal, usage, webhooks } from '@polar-sh/better-auth'
import {
  polarClient,
  POLAR_TIERS,
  ensureFreeTier,
  revokeFreeTier,
} from './polar'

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

  // Free tier on signup: the Polar product is what grants the 200 credits, so
  // every new user needs a subscription to it. `create.after` is the only place
  // that catches *every* signup (email+password or otherwise) without touching
  // the signup form — and Better Auth collects the Polar plugin's own
  // `create.after` (which creates the customer this call needs) before the
  // hooks configured here, so the customer already exists by the time it runs.
  databaseHooks: {
    user: {
      create: {
        after: async (user, context) => {
          try {
            await ensureFreeTier(user.id)
          } catch (error) {
            // The account is created and the customer exists; a billing outage
            // must not eat the signup. `ensureFreeTier` stays a no-op once a
            // plan landed, so this can simply be re-run for that user later.
            context?.context.logger.error(
              `Polar free tier subscription failed. Error: ${error}`,
            )
          }
        },
      },
    },
  },

  // Must stay last: it lets Better Auth set cookies through TanStack Start's
  // request/response instead of the raw `Set-Cookie` header.
  plugins: [
    polar({
      client: polarClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          // Slug per paid tier so the client asks for a plan by name —
          // `authClient.checkout({ slug: 'pro' })` — instead of shipping Polar
          // product ids into the browser. Free is absent on purpose: it is
          // granted on signup, and only free products can be subscribed to
          // outside a checkout.
          products: [
            { productId: POLAR_TIERS.pro, slug: 'pro' },
            { productId: POLAR_TIERS.enterprise, slug: 'enterprise' },
          ],
          successUrl: '/settings/price',
          authenticatedUsersOnly: true,
        }),
        portal(),
        usage(),
        webhooks({
          secret: process.env.POLAR_WEBHOOK_SECRET!,
          // One plan per customer: the paid subscription that just became
          // active replaces the free one. `active` rather than `created` so an
          // abandoned or unpaid checkout can never leave the user with no plan,
          // and a no-op when there is no free plan to drop.
          onSubscriptionActive: async ({ data }) => {
            const userId = data.customer.external_id
            if (!userId || data.product_id === POLAR_TIERS.free) return
            await revokeFreeTier(userId)
          },
          // ...and a plan that ends with nothing behind it falls back to free,
          // whoever ended it (this endpoint, the customer portal, a failed
          // payment, or the dashboard). Guarded by "holds no plan", so revoking
          // the free plan on an upgrade cannot loop back into creating one.
          onSubscriptionRevoked: async ({ data }) => {
            const userId = data.customer.external_id
            if (!userId) return
            await ensureFreeTier(userId)
          },
        }),
      ],
    }),
    tanstackStartCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
export type User = Session['user']
