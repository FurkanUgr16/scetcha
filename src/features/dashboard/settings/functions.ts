import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { auth } from '#/lib/auth'
import { authMiddleware } from '#/lib/auth.functions'
import {
  AVATAR_OBJECT,
  deleteUserAsset,
  listUserAssets,
  uploadUserAsset,
} from '#/db/s3-client'

/**
 * The profile the settings form edits, and the rule the request has to satisfy.
 *
 * Exported because both sides state the rule once: the form validates it before
 * it sends, `updateUser` re-checks it after the boundary (a browser-side check
 * is only as strong as the browser running it).
 */
export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be at most 60 characters'),
  file: z
    .file()
    .optional()
    .refine((file) => !file || file.size > 0, 'The selected image is empty'),
})

/** What the profile form holds — the `file` is the picked image, unsent until saved. */
export type UpdateProfileValues = z.infer<typeof updateProfileSchema>

/**
 * Update the signed-in user's name and, when one was picked, their avatar.
 *
 * The client hands over the `FormData` of the profile form (`name`, optional
 * `file`) — the same transport `uploadObject` uses, because Start posts a
 * `FormData` body as `multipart/form-data` and a `File` cannot travel any other
 * way. The user id comes from `authMiddleware`, never from the body.
 *
 * The avatar is written to the fixed `AVATAR_OBJECT` key and `user.image` gets
 * `/api/avatar` — the address `src/routes/api/avatar.ts` serves. The column
 * cannot hold a storage URL: the `assets` bucket is private, so the only URL a
 * browser can read is a presigned one, and that expires in 15 minutes.
 */
export const updateUser = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    const name = data.get('name')
    const file = data.get('file')

    return updateProfileSchema.parse({
      name: typeof name === 'string' ? name : '',
      // An empty `File` is what an untouched `<input type="file">` contributes;
      // it means "no new avatar", not "upload this".
      ...(file instanceof File && file.size > 0 ? { file } : {}),
    })
  })
  .handler(async ({ context, data }) => {
    const { user, headers } = context

    const body: { name: string; image?: string } = { name: data.name }

    if (data.file) {
      // Throws (and the request fails) unless the image really landed, so a
      // failed upload can never leave `user.image` pointing at nothing.
      await uploadUserAsset(user.id, data.file, AVATAR_OBJECT)
      // `?v=` because the address is fixed and the object behind it is replaced:
      // an unchanged `src` is one the browser never re-requests, so without a new
      // value the old photo would keep rendering until a full reload. The route
      // reads its path only and ignores the query.
      body.image = `/api/avatar?v=${Date.now()}`
    }

    return auth.api.updateUser({ headers, body })
  })

/**
 * Delete the account, its data, and the files that go with it.
 *
 * The session is the authority here, not the typed email: `data.email` only has
 * to match what the session already says, so a stray click on the button cannot
 * delete anybody. Better Auth is then asked to delete its own rows (and
 * `projects` cascade, `#/db/schema`) rather than this handler writing SQL — see
 * `#/lib/auth` for the `session.freshAge: 0` that lets an email-only
 * confirmation through without a password.
 */
export const deleteUser = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(z.object({ email: z.email() }))
  .handler(async ({ context, data }) => {
    const { headers, user } = context

    if (data.email.trim().toLowerCase() !== user.email.toLowerCase()) {
      throw new Error('The email does not match your account')
    }

    const result = await auth.api.deleteUser({ headers, body: {} })

    if (!result.success) {
      throw new Error('Failed to delete user')
    }

    // The user row goes, and `projects` cascade with it (`#/db/schema`); uploads
    // live in the bucket, so they are removed here — otherwise deleting an
    // account would leave someone's images behind under a prefix nobody can list.
    // shortcut: purged after the account is gone, so a failed request here orphans
    // objects rather than deleting files the user may still need. Needs a retry
    // queue (or `user.deleteUser.afterDelete`) if that ever has to be exact.
    for (const asset of await listUserAssets(user.id)) {
      await deleteUserAsset(user.id, asset.key)
    }

    return result
  })
