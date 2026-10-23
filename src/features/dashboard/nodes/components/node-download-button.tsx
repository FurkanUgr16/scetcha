import { IconDownload } from '@tabler/icons-react'

import { Button } from '#/components/ui/button'
import { Spinner } from '#/components/ui/spinner'

import { useDownloadContent } from '../use-download-content'

/**
 * The Download button every AI node's footer shows.
 *
 * It reads `NodeData.output` and writes nothing: a download is not board state, so
 * unlike the rest of the node there is no `useNodeData` here to save it. It takes
 * the first url — the one `NodeResult` paints — so the file and the picture on the
 * node are the same content even on an image node that came back with several.
 *
 * Disabled rather than hidden while the node holds nothing, so the footer (which has
 * its own border) does not appear and disappear as the board runs.
 */
export function NodeDownloadButton({ output }: { output?: string | string[] }) {
  const download = useDownloadContent()
  const src = Array.isArray(output) ? output[0] : output

  return (
    <Button
      variant="outline"
      size="xs"
      className="nodrag"
      disabled={!src || download.isPending}
      onClick={() => src && download.mutate(src)}
      aria-label="Download generated content"
    >
      {download.isPending ? (
        <Spinner className="animate-spin" />
      ) : (
        <IconDownload />
      )}
      Download
    </Button>
  )
}
