import { createFileRoute } from '@tanstack/react-router'

import { auth } from '#/lib/auth'

/**
 * Mounts the Better Auth handler as a TanStack Start server route.
 *
 * Every Better Auth endpoint lives under here, e.g.
 *   POST /api/auth/sign-up/email
 *   POST /api/auth/sign-in/email
 *   GET  /api/auth/get-session
 *   POST /api/auth/sign-out
 */
export const Route = createFileRoute('/api/auth/$')({
  server: {
    handlers: {
      GET: ({ request }) => auth.handler(request),
      POST: ({ request }) => auth.handler(request),
    },
  },
})
