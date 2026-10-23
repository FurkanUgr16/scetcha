import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { authMiddleware } from '#/lib/auth.functions'

/**
 * Bring one node's generated content to the visitor's computer.
 *
 * `NodeData.output` is a url the model host serves, and a browser cannot read it
 * itself: those hosts send no CORS headers, so a `fetch` of one from the page fails,
 * and the `download` attribute is ignored on a cross-origin link (the tab would
 * just navigate to the image). The bytes therefore come through here — fetched
 * server-side, handed over as base64, turned back into a file by
 * `./use-download-content`.
 *
 * POST rather than GET although it reads: the response is the file itself, and a
 * cached copy of a url that expires (`runNode`: model output urls live about an
 * hour) is worse than a second fetch.
 *
 * `url` is client input, so `assertOutputUrl` confines it to the hosts model
 * outputs live on before anything is fetched. Without that this endpoint would
 * fetch whatever address the browser named — including addresses only the server's
 * own network answers.
 */

/** Hosts a generated file can live on; matched as a host or any subdomain of it. */
const OUTPUT_HOSTS = ['replicate.delivery']

/**
 * What one download may carry. The cap exists because the bytes cross the boundary
 * twice — buffered here, rebuilt in the browser — and base64 is ~33% bigger than
 * the file. A video that exceeds it needs a streaming route handler instead of a
 * server function (see `src/routes/api/avatar.ts` for that shape).
 */
const MAX_DOWNLOAD_BYTES = 50 * 1024 * 1024

/** Extension for a content type when the url's own name has none. */
const EXTENSIONS: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
}

/**
 * The url, parsed, when it points at generated content.
 *
 * Exported for its own test: it is the one thing standing between this endpoint and
 * a caller-chooses-the-target read.
 */
export function assertOutputUrl(url: string) {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    throw new Error(`Not a url: ${url}`)
  }

  const host = parsed.hostname.toLowerCase()
  const allowed = OUTPUT_HOSTS.some(
    (entry) => host === entry || host.endsWith(`.${entry}`),
  )

  if (parsed.protocol !== 'https:' || !allowed) {
    throw new Error(`Not a host generated content lives on: ${host}`)
  }

  return parsed
}

/**
 * The name the file lands on disk with: the url's last path segment when it carries
 * an extension (Replicate names its outputs `output.png` / `output.mp4`), otherwise
 * `generated.<ext>` from the response's content type.
 *
 * Characters a filesystem rejects become `_`: the segment is part of a url, so
 * anything printable can sit in it, and a name Windows refuses is a failed download
 * with nothing to say why.
 */
export function filenameOf(url: URL, contentType: string) {
  const segment = url.pathname.split('/').pop() ?? ''
  let name = segment
  try {
    name = decodeURIComponent(segment)
  } catch {
    // A half-written escape (`%zz`) is not worth failing a download over.
  }

  name = name.replace(/[\\/:*?"<>|]/g, '_').trim()

  return /\.[A-Za-z0-9]{1,5}$/.test(name)
    ? name
    : `generated${EXTENSIONS[contentType] ?? ''}`
}

/**
 * One generated file as base64, plus what to call it and what it is.
 *
 * The caller is the node whose button was pressed; it sends the url its own
 * `data.output` already holds, so the file and the preview on the node cannot
 * disagree. Any signed-in user may download any generated url — the url is the
 * capability, unguessable and short-lived, and it is the same one the board renders.
 */
export const downloadContent = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(z.object({ url: z.string().min(1) }))
  .handler(async ({ data }) => {
    const url = assertOutputUrl(data.url)

    const response = await fetch(url)
    if (!response.ok) {
      // Almost always an expired url: model output is kept for about an hour, so a
      // board from yesterday points at bytes that are gone. The message says so in
      // the toast rather than blaming the network.
      throw new Error(
        `Generated content is no longer available (${response.status}) — run the node again`,
      )
    }

    const contentType =
      response.headers.get('content-type') ?? 'application/octet-stream'
    const declared = Number(response.headers.get('content-length'))
    if (declared > MAX_DOWNLOAD_BYTES) {
      throw new Error('Generated content is too large to download')
    }

    const bytes = new Uint8Array(await response.arrayBuffer())
    if (bytes.byteLength > MAX_DOWNLOAD_BYTES) {
      throw new Error('Generated content is too large to download')
    }

    return {
      filename: filenameOf(url, contentType),
      contentType,
      base64: Buffer.from(bytes).toString('base64'),
    }
  })
