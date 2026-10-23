import { useMutation } from '@tanstack/react-query'
import { usePostHog } from '@posthog/react'

import { toast } from '#/components/ui/toast'

import { downloadContent } from './download.functions'

/**
 * Download one node's generated content to the visitor's computer.
 *
 * `mutate(url)` takes the url a node's `data.output` holds — the same one its
 * preview renders. The bytes arrive through `downloadContent` because the model
 * host serves them without CORS headers (see that file), and a mutation is what the
 * button needs from that: `isPending` while a video is in flight, and one toast when
 * a url has expired.
 *
 * Nothing to invalidate — this writes to the browser's downloads, not to a cache.
 */
export function useDownloadContent() {
  const posthog = usePostHog()

  return useMutation({
    mutationFn: async (url: string) => {
      const file = await downloadContent({ data: { url } })
      saveToDisk(file.base64, file.contentType, file.filename)
      return file.filename
    },
    onSuccess: () => {
      posthog.capture('content_downloaded')
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        title: 'Failed to download',
        description: error.message,
      })
    },
  })
}

/**
 * Base64 as a file in the browser's download manager.
 *
 * An object URL rather than a `data:` href so the download name is the file's own
 * (`download` is what makes it a save instead of a navigation, and it works on a
 * same-origin object URL where it does not on the model host's url).
 *
 * The revoke waits: the download reads the blob after this function returns, so
 * revoking on the same tick can cut the file short. 30s of held bytes beats a
 * truncated download.
 */
function saveToDisk(base64: string, contentType: string, filename: string) {
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
  const href = URL.createObjectURL(new Blob([bytes], { type: contentType }))

  const link = Object.assign(document.createElement('a'), {
    href,
    download: filename,
  })
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(href), 30_000)
}
