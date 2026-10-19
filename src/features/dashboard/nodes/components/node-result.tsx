import { IconMovieOff, IconPhotoOff } from '@tabler/icons-react'

const emptyState = {
  image: { Icon: IconPhotoOff, label: 'No Image Created' },
  video: { Icon: IconMovieOff, label: 'No Video Created' },
}

/**
 * The result slot shared by every node: the produced media, or the empty state
 * until there is one.
 *
 * `output` is `NodeData.output` — the field the node already persists (a url, or
 * the list of urls a run can return; `AddNode` creates it as `[]`). So the empty
 * state is what a node that has never produced anything looks like. `kind` only
 * picks the empty-state icon and wording, there is no player yet: a video url
 * still renders as an `<img>`.
 *
 * Rendering only: writing a result into `data` is not implemented.
 */
export function NodeResult({
  output,
  kind = 'image',
}: {
  output?: string | string[]
  kind?: keyof typeof emptyState
}) {
  const src = Array.isArray(output) ? output[0] : output

  if (!src) {
    const { Icon, label } = emptyState[kind]

    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border">
        <Icon className="w-8 h-8 text-muted-foreground" />
        <span className="text-muted-foreground text-xs">{label}</span>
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
