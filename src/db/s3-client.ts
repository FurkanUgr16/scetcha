import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

/**
 * Neon Object Storage access — server only.
 *
 * The `assets` bucket is `private`, so every operation needs the branch
 * credential and every read a browser performs goes through a presigned URL.
 * Neon injects the AWS-standard vars (`AWS_ACCESS_KEY_ID`,
 * `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`) — locally via
 * `neon env pull` / the `dev` script — so the SDK reads credentials, endpoint
 * and region straight from the environment and `forcePathStyle` is the only
 * setting that has to be explicit (Neon speaks path-style addressing only).
 *
 * Never import this from a component: it holds a credentialed client. Callers
 * pass the id of the signed-in user (`context.user.id` from
 * `#/lib/auth.functions`, never client input) and every helper below confines
 * itself to that user's `users/<userId>/` prefix.
 */
const s3 = new S3Client({ forcePathStyle: true })

const BUCKET = 'assets'

/**
 * What one upload may carry: an image of at most 10 MiB.
 *
 * The same rule the reference-image dropzone states, enforced here because a
 * browser-side check is only as strong as the browser running it. Neon allows
 * objects up to 5 GiB — the cap is this app's, not the storage's.
 *
 * shortcut: `file.type` is the content type the *request* declares, so a
 * mislabelled file gets through; a real check means sniffing the bytes.
 * Uploading another medium (video, say) means widening this allowlist.
 */
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
const UPLOAD_TYPES = ['image/png', 'image/jpeg']

/** Presigned GET lifetime — long enough to render a page, short enough to re-issue. */
const URL_TTL_SECONDS = 15 * 60

/**
 * The one object a user's avatar points at.
 *
 * Fixed name on purpose: `user.image` cannot hold a presigned URL (it expires
 * with `URL_TTL_SECONDS`), so it holds this route's URL instead — `/api/avatar`,
 * plus a per-upload `?v=` so a replaced photo is a changed `src` — and that route
 * signs *this* key per request (`src/routes/api/avatar.ts`). One key also means
 * a new avatar replaces the old bytes rather than orphaning them.
 */
export const AVATAR_OBJECT = 'avatar.png'
// The extension is cosmetic — `uploadUserAsset` sets `ContentType` from the file's
// own type, so a jpeg stored under this key is still served as `image/jpeg`.

/** Better Auth user ids are `[A-Za-z0-9]`; the charset keeps the prefix safe. */
const USER_ID_RE = /^[A-Za-z0-9_-]{1,128}$/

/** An object as the caller is allowed to see it: key relative to the owner's prefix. */
export type UserAsset = {
  key: string
  name: string
  size: number
  uploadedAt: Date
  /** Presigned GET URL; the bucket is private, so this is how a browser reads it. */
  url: string
}

function assertUserId(userId: string) {
  if (!USER_ID_RE.test(userId)) {
    throw new Error('Invalid user id')
  }
  return userId
}

/** Everything a user owns lives under this prefix, and only here. */
function userPrefix(userId: string) {
  return `users/${assertUserId(userId)}/`
}

/**
 * Full key for `name` inside the owner's prefix.
 *
 * `name` may nest (`png/cat.png`) and each segment is trimmed; blank segments
 * are dropped and dot segments rejected, so a crafted name can never address
 * another user's object. Uploading a name that already exists replaces that
 * object — the key is the name, so a rename is an upload plus a delete.
 */
export function assetKey(userId: string, name: string) {
  const segments = name
    .replace(/\\/g, '/')
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean)
  if (segments.some((segment) => segment === '.' || segment === '..')) {
    throw new Error(`Invalid asset name: ${name}`)
  }
  if (segments.length === 0) {
    throw new Error('Asset name is empty')
  }
  return `${userPrefix(userId)}${segments.join('/')}`
}

/**
 * `key` unchanged when it belongs to `userId`, otherwise "not found".
 *
 * `key` arrives from the client (list result, delete click), so ownership is
 * re-checked here rather than trusted; the message is the same one a wrong id
 * gets, so it cannot be used to probe other users' keys.
 */
export function ownedKey(userId: string, key: string) {
  const prefix = userPrefix(userId)
  if (key.length <= prefix.length || !key.startsWith(prefix)) {
    throw new Error('Asset not found')
  }
  return key
}

function signedGetUrl(key: string) {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), {
    expiresIn: URL_TTL_SECONDS,
  })
}

/**
 * A presigned GET for one of the caller's objects.
 *
 * How a stored key becomes a URL something outside the app can read — a browser
 * `<img>`, or Replicate downloading a node's reference image. Ownership is checked
 * the same way every other read does it, so a key from elsewhere never signs.
 */
export async function getUserAssetUrl(userId: string, key: string) {
  return signedGetUrl(ownedKey(userId, key))
}

/**
 * Store `file` under the caller's prefix and return its key plus a URL.
 *
 * `file` comes from a `FormData`, so both its `name` and its declared type are
 * user-controlled — which is why the key is built through `assetKey` and never
 * used as given.
 *
 * `name` defaults to the file's own name; a caller that must not let two uploads
 * land on the same key passes one of its own (the key *is* the address, so
 * uploading a name twice replaces those bytes — see `uploadObject`).
 */
export async function uploadUserAsset(
  userId: string,
  file: File,
  name = file.name,
): Promise<Pick<UserAsset, 'key' | 'url'>> {
  if (!UPLOAD_TYPES.includes(file.type)) {
    throw new Error(`Unsupported file type: ${file.type || 'unknown'}`)
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      `Asset is larger than ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MiB`,
    )
  }

  const key = assetKey(userId, name)

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: new Uint8Array(await file.arrayBuffer()),
      ContentType: file.type || 'application/octet-stream',
    }),
  )

  return { key, url: await signedGetUrl(key) }
}

/**
 * Every object the user owns.
 *
 * Follows `NextContinuationToken` to the end of the prefix so a list is never
 * silently truncated at the 1.000-object page boundary.
 */
export async function listUserAssets(userId: string): Promise<UserAsset[]> {
  const prefix = userPrefix(userId)
  const assets: UserAsset[] = []
  let continuationToken: string | undefined

  do {
    const response = await s3.send(
      new ListObjectsV2Command({
        Bucket: BUCKET,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      }),
    )

    for (const object of response.Contents ?? []) {
      if (!object.Key) continue
      assets.push({
        key: object.Key,
        name: object.Key.slice(prefix.length),
        size: object.Size ?? 0,
        uploadedAt: object.LastModified ?? new Date(0),
        // shortcut: presigns per page; switch to on-demand presigning if a user
        // ever owns enough objects for this to show up in a trace.
        url: await signedGetUrl(object.Key),
      })
    }

    continuationToken = response.NextContinuationToken
  } while (continuationToken)

  return assets
}

/**
 * Remove one of the caller's objects.
 *
 * Idempotent like `deleteProject`: S3 answers success for a key that is already
 * gone, and a key outside the caller's prefix throws before anything is sent.
 */
export async function deleteUserAsset(userId: string, key: string) {
  await s3.send(
    new DeleteObjectCommand({ Bucket: BUCKET, Key: ownedKey(userId, key) }),
  )

  return { key }
}
