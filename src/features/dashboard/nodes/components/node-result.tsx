import { IconPhotoOff } from '@tabler/icons-react'

/**
 * The result slot shared by every node: the produced image, or the empty state
 * until there is one.
 *
 * `output` is `NodeData.output` — the field the node already persists (a url, or
 * the list of urls a run can return; `AddNode` creates it as `[]`). So the empty
 * state is what a node that has never produced anything looks like. Rendering
 * only: writing a result into `data` is not implemented yet, and a video output
 * still renders as an image tag until the nodes can play one.
 */
export function NodeResult({ output }: { output?: string | string[] }) {
  const src = Array.isArray(output) ? output[0] : output

  if (!src) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border">
        <IconPhotoOff className="w-8 h-8 text-muted-foreground" />
        <span className="text-muted-foreground text-xs">No Image Created</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt="Generated image"
      loading="lazy"
      decoding="async"
      className="bg-background aspect-video w-40 rounded-md object-cover"
    />
  )
}
