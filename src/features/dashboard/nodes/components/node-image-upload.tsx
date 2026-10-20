import { useState } from 'react'
import { IconTrash, IconUpload } from '@tabler/icons-react'

import { Button } from '#/components/ui/button'
import {
  FileUpload,
  FileUploadDropzone,
  type FileUploadProps,
} from '#/components/ui/file-upload'
import { Separator } from '#/components/ui/separator'
import { Spinner } from '#/components/ui/spinner'
import { toast } from '#/components/ui/toast'
import {
  useDeleteObject,
  useObjectAssets,
  useUploadObject,
} from '#/db/use-upload-objectStorage'

/**
 * The image rule, in the two places it has to be stated: here for the picker (a
 * rejected file never leaves the browser, and the reason is shown), and in
 * `#/db/s3-client`'s `uploadUserAsset` for the request itself — the client check
 * is only as strong as the browser running it.
 */
const ACCEPT = 'image/png,image/jpeg'
const MAX_BYTES = 10 * 1024 * 1024

/** File sizes as file sizes: the byte count the object list reports, unit and all. */
const bytes = new Intl.NumberFormat('en', {
  style: 'unit',
  unit: 'byte',
  unitDisplay: 'short',
  maximumFractionDigits: 1,
})

/**
 * A file this node holds: the key, a URL to render it, and the two fields the row
 * shows. Satisfied both by an entry of the object list (whose `name` is the key
 * relative to the owner's prefix) and by the upload response (whose `name` is the
 * file's own) — hence the basename taken at the row.
 */
type UploadedFile = { key: string; url: string; name: string; size: number }

/**
 * The upload half of an Image Node: the dropzone while it holds nothing, the file
 * (thumbnail, name, size) with a delete once it holds something.
 *
 * One component because the board and the right-sidebar editor edit the same
 * node, and both need the same limits, preview and error handling. It is given the
 * key it shows and a write for it, and owns nothing else: the Image Node hands it
 * `data.output` (the file is that node's output to the board) and an AI node hands
 * it `data.inputs.additionalInput` (the reference image). Whoever owns the field
 * owns the write — those two fields sit at different depths of `data`, which is why
 * this is a controlled input rather than a second `useNodeData` call.
 *
 * Only the key is persisted. The `assets` bucket is private and a presigned GET
 * expires (15 min), so the name, the size and the URL to render are read back off
 * the caller's own object list — the list one query backs, however many nodes read
 * from it. `uploadObject` stores the bytes under a per-upload folder, which is why
 * the display name is the last segment of `asset.name`.
 *
 * `onUpload` is the file-upload component's hook for a real transport: it drives
 * each file's progress/success/error state itself. It cannot report *percent* —
 * Start posts the `FormData` with `fetch`, which has no upload progress — so the
 * dropzone shows pending rather than a bar.
 */
export function NodeImageUpload({
  value,
  onChange,
  label = 'Upload image',
}: {
  /** The key the node holds — or the list of urls a run produced, which is never a file. */
  value?: string | string[]
  onChange: (key: string | undefined) => void
  label?: string
}) {
  const upload = useUploadObject()
  const removeObject = useDeleteObject()
  const { data: assets } = useObjectAssets()
  // What this node just uploaded, kept until the object list — the thing that
  // carries a fresh presigned URL — comes back with it. Without it the dropzone
  // would flash back for the length of that refetch between "uploaded" and
  // "file row"; the `key === value` guard is also its whole lifetime, so a replace
  // or a delete retires it on its own.
  const [recent, setRecent] = useState<UploadedFile>()

  // `value` is `string | string[]` because a run can return several urls; an upload
  // puts one key in it, so a list is never an uploaded file.
  const key = typeof value === 'string' ? value : undefined

  const asset =
    assets?.find((object) => object.key === key) ??
    (recent?.key === key ? recent : undefined)

  const onUpload: NonNullable<FileUploadProps['onUpload']> = async (
    files,
    { onSuccess, onError },
  ) => {
    for (const file of files) {
      try {
        const uploaded = await upload.mutateAsync(file)
        setRecent({
          key: uploaded.key,
          url: uploaded.url,
          name: file.name,
          size: file.size,
        })
        onChange(uploaded.key)
        onSuccess(file)
      } catch (error) {
        onError(
          file,
          error instanceof Error ? error : new Error('Upload failed'),
        )
      }
    }
  }

  if (asset) {
    // The original name, without the uuid folder the object is stored under.
    const name = asset.name.split('/').pop() ?? asset.name

    const remove = async () => {
      try {
        await removeObject.mutateAsync(asset.key)
      } catch {
        // `useDeleteObject` toasts. The node keeps pointing at the object it
        // still has rather than losing the reference to a file that is out there.
        return
      }

      onChange(undefined)
    }

    return (
      <div className="nodrag flex flex-col gap-2">
        <img
          src={asset.url}
          alt={name}
          loading="lazy"
          decoding="async"
          className="w-full rounded-md border object-contain"
        />
        <Separator />
        <div className="flex min-w-0 items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="block truncate text-sm" title={name}>
              {name}
            </p>
            <p className="text-xs text-muted-foreground">
              {bytes.format(asset.size)}
            </p>
          </div>
          <Button
            size="icon-sm"
            variant="destructive"
            disabled={removeObject.isPending}
            onClick={remove}
            aria-label={`Remove ${name}`}
          >
            {removeObject.isPending ? (
              <Spinner className="animate-spin" />
            ) : (
              <IconTrash />
            )}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <FileUpload
      accept={ACCEPT}
      maxSize={MAX_BYTES}
      onUpload={onUpload}
      onFileReject={(_file, message) =>
        toast.add({
          type: 'error',
          title: 'Image not accepted',
          description: message,
        })
      }
      disabled={upload.isPending}
      label={label}
    >
      <FileUploadDropzone className="nodrag aspect-video gap-1.5 p-3">
        {upload.isPending ? (
          <Spinner className="size-5 animate-spin text-muted-foreground" />
        ) : (
          <IconUpload className="size-5 text-muted-foreground" />
        )}
        <span className="text-sm">
          {upload.isPending ? 'Uploading…' : 'Drag and drop the image here'}
        </span>
        <span className="text-[11px] text-muted-foreground">
          or click to browse (max 10MB)
        </span>
      </FileUploadDropzone>
    </FileUpload>
  )
}
