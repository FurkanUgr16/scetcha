import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { toast } from '#/components/ui/toast'

import { deleteObject, listObject, uploadObject } from './storage.functions'

/**
 * Client-side access to the caller's objects in Neon Object Storage.
 *
 * The browser never talks to S3: the `assets` bucket is `private` and the only
 * credential for it is the branch secret in the server env. Everything here goes
 * through the server functions in `#/db/storage.functions`, which take the owner
 * from the session and confine every read/write to `users/<id>/`.
 *
 * Not exported from `#/db` on purpose — `#/db/index.ts` is the server-only drizzle
 * client, and this module is the client half of the same feature.
 */
const queryKeys = {
  all: ['objects'] as const,
}

/**
 * The caller's own objects, each with a presigned GET URL.
 *
 * The URL is the only way a browser reads a private object, and
 * `URL_TTL_SECONDS` in `#/db/s3-client` keeps it valid for 15 minutes.
 *
 * shortcut: a view left open past that TTL renders dead URLs — a list that
 * outlives a page view needs `refetchInterval`, or presign per render instead of
 * per list read.
 */
export const objectAssetsOptions = queryOptions({
  queryKey: queryKeys.all,
  queryFn: () => listObject(),
})

/** Every object the signed-in user owns. */
export function useObjectAssets() {
  return useQuery(objectAssetsOptions)
}

/**
 * Upload one file into the signed-in user's prefix.
 *
 * `mutate(file)` takes the `File` straight out of an `<input type="file">` or a
 * drop event; the `FormData` wrapper is the server function's transport contract
 * (`uploadObject`'s validator reads the field named `file`) and the `multipart`
 * body is what Start's client sends when it is handed one. The key comes back
 * from the server — `assetKey` derives it from the session id and the file name,
 * so the name a drop event carries is never trusted here.
 *
 * Resolves to `{ key, url }` (a presigned GET for what was just written);
 * `isPending` covers the request but there are no progress events — Start posts
 * the body with `fetch`, which cannot report upload progress.
 *
 * Uploading a name that already exists replaces that object, which is why a
 * settled upload invalidates `queryKeys.all`: an asset list showing the old bytes
 * would be wrong even though the request succeeded.
 */
export function useUploadObject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return uploadObject({ data: form })
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: queryKeys.all })
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        title: 'Failed to upload file',
        description: error.message,
      })
    },
  })
}

/**
 * Delete one of the signed-in user's objects — `mutate(asset.key)`.
 *
 * The key is the whole address: no Postgres row points at an object (see
 * `#/db/schema`), so removing it is the entire operation, and `deleteUserAsset`
 * is idempotent — a key that is already gone succeeds. A key from outside the
 * caller's prefix is rejected server-side as `Asset not found`, so a stale
 * cached key from another user reads as "already deleted" rather than probing.
 *
 * The invalidated list is what the user sees happen to the file, which is also
 * why a failure has to be shown: the entry simply stays.
 */
export function useDeleteObject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (key: string) => deleteObject({ data: { key } }),
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: queryKeys.all })
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        title: 'Failed to delete file',
        description: error.message,
      })
    },
  })
}
