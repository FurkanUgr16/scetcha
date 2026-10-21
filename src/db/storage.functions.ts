import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { authMiddleware } from '#/lib/auth.functions'

import { deleteUserAsset, listUserAssets, uploadUserAsset } from './s3-client'

/**
 * The signed-in user's objects in Neon Object Storage.
 *
 * Thin server-function wrappers over `#/db/s3-client` — that module holds the
 * credentialed S3 client, so it must never be imported from a component. These
 * are the only callers a browser is allowed to reach, and every one of them
 * takes the owner from `context.user.id` (guaranteed by `authMiddleware`,
 * redirected to `/login` when signed out) rather than from client input.
 */

/**
 * Upload one image into the caller's `users/<id>/` prefix.
 *
 * The client sends the `FormData` of an `<input type="file">` straight through
 * (`uploadObject({ data: formData })` — Start posts it as
 * `multipart/form-data`, POST only), so the validator's job is to pull the file
 * out of the `file` field; the name inside it is untrusted and `assetKey`
 * rebuilds the key from the session id. Size limit and key scoping live in
 * `uploadUserAsset`.
 *
 * The stored name is a fresh uuid folder around the file's own name: the key is
 * the address, so two nodes that upload a file called `cat.png` would otherwise
 * share one object and one upload would silently rewrite the other's image. The
 * folder keeps `cat.png` readable at the end of the key, which is what the node
 * shows as the file name.
 */
export const uploadObject = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    const file = data.get('file')
    if (!(file instanceof File) || file.size === 0) {
      throw new Error('A non-empty "file" field is required')
    }
    return { file }
  })
  .handler(async ({ context, data }) => {
    return await uploadUserAsset(
      context.user.id,
      data.file,
      `${crypto.randomUUID()}/${data.file.name}`,
    )
  })

/**
 * Every object the caller owns, each with a short-lived presigned GET URL
 * (the `assets` bucket is private, so the URL is how the browser reads it).
 */
export const listObject = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    return await listUserAssets(context.user.id)
  })

/**
 * Delete one object by key.
 *
 * `key` comes from the client, so `deleteUserAsset` re-checks it against the
 * caller's prefix: someone else's key reads as `Asset not found`. Idempotent —
 * a key that is already gone succeeds.
 */
export const deleteObject = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(
    z.object({
      key: z.string().min(1),
    }),
  )
  .handler(async ({ context, data }) => {
    return await deleteUserAsset(context.user.id, data.key)
  })
