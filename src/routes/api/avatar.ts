import { createFileRoute } from '@tanstack/react-router'

import { assetKey, AVATAR_OBJECT, getUserAssetUrl } from '#/db/s3-client'
import { auth } from '#/lib/auth'

/**
 * Serves the signed-in user's avatar — the reason `user.image` holds
 * `/api/avatar` instead of a storage URL.
 *
 * The `assets` bucket is private, so the only URL a browser can read is a
 * presigned one, and those expire (`URL_TTL_SECONDS`, 15 min). Saving one in
 * `user.image` would break every avatar a quarter of an hour after the upload,
 * so the column holds this route instead and the signature is minted per
 * request: `/api/auth/$` is the same shape of server-only handler.
 *
 * Nothing identifies the user in the URL, and the query string (`?v=`, which is
 * what makes a replaced photo a new `src`) is not read: the key is derived from
 * the session, which is also what makes an `<img src={user.image}>` safe to
 * render anywhere.
 */
export const Route = createFileRoute('/api/avatar')({
  server: {
    handlers: {
      GET: ({ request }) => redirectToOwnAvatar(request),
    },
  },
})

async function redirectToOwnAvatar(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })

  if (!session) {
    return new Response('Unauthorized', { status: 401 })
  }

  // Presigning does not check that the object exists, so a user who never
  // uploaded an avatar gets a 404 here instead of a redirect to dead bytes.
  if (!session.user.image) {
    return new Response('Not found', { status: 404 })
  }

  const url = await getUserAssetUrl(
    session.user.id,
    assetKey(session.user.id, AVATAR_OBJECT),
  )

  // `no-store`: the signature in the target URL is short-lived, so caching this
  // redirect would cache a dead one. The object itself is cached by the browser.
  return new Response(null, {
    status: 302,
    headers: { location: url, 'cache-control': 'no-store' },
  })
}
