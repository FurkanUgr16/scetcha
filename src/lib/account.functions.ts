import { createServerFn } from '@tanstack/react-start'

import { authMiddleware } from '#/lib/auth.functions'

/**
 * Example of a protected server function.
 *
 * `authMiddleware` makes the session check impossible to forget, and the user id
 * comes from `context.user` — never from an argument the client controls
 * (`auth-server-functions`). Only non-sensitive identity fields are returned: no
 * password hash, no session token, no OAuth tokens (`sec-sensitive-data`).
 */
export const getAccountSummary = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => ({
    id: context.user.id,
    name: context.user.name,
    email: context.user.email,
    emailVerified: context.user.emailVerified,
    image: context.user.image ?? null,
    createdAt: context.user.createdAt,
  }))
