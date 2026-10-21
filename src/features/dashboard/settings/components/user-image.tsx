import { useMemo } from 'react'
import { IconPhoto, IconTrash } from '@tabler/icons-react'

import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadList,
  FileUploadTrigger,
} from '#/components/ui/file-upload'
import { toast } from '#/components/ui/toast'

import {
  fallbackAvatar,
  initials,
} from '#/features/dashboard/components/nav-user'

import { useUser } from '../hooks/use-user'

/**
 * The image rule, stated here for the picker and enforced by `uploadUserAsset`
 * for the request itself — the same pair `#/features/dashboard/nodes/components/node-image-upload`
 * uses, with the same numbers.
 */
const ACCEPT = 'image/png,image/jpeg'
const MAX_BYTES = 2 * 1024 * 1024

/**
 * The avatar picker: the current photo, a dropzone, and the picked file until it
 * is saved.
 *
 * Controlled by its caller (the profile form owns the write, and so `Cancel` can
 * put the pending file back), and it uploads nothing on its own — the file is
 * handed over and travels with the name in the same request.
 *
 * `user.image` is not a storage URL: the bucket is private, so it holds
 * `/api/avatar`, which signs the object per request and keeps rendering after
 * the 15-minute presign window closes.
 */
export function UserImage({
  value,
  onChange,
}: {
  /** The file picked but not saved yet. */
  value?: File
  onChange: (file: File | undefined) => void
}) {
  const { data: user } = useUser()

  // `FileUpload` is controlled by a `File[]`; the profile has one avatar, and the
  // memo keeps the array's identity stable across renders (its store re-syncs on
  // `value`, so a fresh array every render would re-dispatch on every render).
  const files = useMemo(() => (value ? [value] : []), [value])

  return (
    <FileUpload
      accept={ACCEPT}
      maxFiles={1}
      maxSize={MAX_BYTES}
      value={files}
      onValueChange={(next) => onChange(next.at(-1))}
      onFileReject={(file, message) =>
        toast.add({
          type: 'error',
          title: `${file.name} was not accepted`,
          description: message,
        })
      }
      label="Profile photo"
    >
      <div className="flex items-center gap-4">
        <Avatar className="size-20 border">
          <AvatarImage src={user?.image || fallbackAvatar(user?.name ?? '')} />
          <AvatarFallback>{initials(user?.name ?? '')}</AvatarFallback>
        </Avatar>

        <FileUploadDropzone className="flex-1 gap-1.5">
          <IconPhoto className="size-5 text-muted-foreground" />
          <span className="text-sm">Drag and drop the image here</span>
          <FileUploadTrigger
            render={<Button type="button" variant="outline" />}
          >
            Select image
          </FileUploadTrigger>
          <span className="text-xs text-muted-foreground">
            PNG or JPEG, max 2MB
          </span>
        </FileUploadDropzone>
      </div>

      <FileUploadList>
        {value && (
          <FileUploadItem value={value} className="items-start">
            <FileUploadItemPreview className="size-20" />
            <FileUploadItemMetadata />
            <FileUploadItemDelete
              render={
                <Button
                  size="icon-sm"
                  variant="destructive"
                  aria-label={`Remove ${value.name}`}
                />
              }
            >
              <IconTrash />
            </FileUploadItemDelete>
          </FileUploadItem>
        )}
      </FileUploadList>
    </FileUpload>
  )
}
