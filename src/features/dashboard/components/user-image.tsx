import { useState, useCallback, useEffect } from 'react'
import { ImageIcon, X } from 'lucide-react'
import { Avatar, AvatarImage } from '#/components/ui/avatar'
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadList,
  FileUploadTrigger,
  FileUploadItem,
  FileUploadItemPreview,
  FileUploadItemMetadata,
  FileUploadItemDelete,
} from '#/components/ui/file-upload'
import { useUser } from '../hooks/use-user'
import { Button } from '#/components/ui/button'

type UserImageProps = {
  onChange: (value: string | undefined) => void
}

const UserImage = ({ onChange }: UserImageProps) => {
  const { data: user } = useUser()
  const [previewUrl, setPreivewUrl] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)

  useEffect(() => {
    setFile(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreivewUrl(null)
    }
  }, [user?.image])

  const handleImageUpload = useCallback(
    ([image]: File[]) => {
      if (!image) return
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
      setFile(image)
      setPreivewUrl(URL.createObjectURL(image))

      const reader = new FileReader()
      reader.onloadend = () => {
        onChange(reader.result as string)
      }
      reader.readAsDataURL(image)
    },
    [onChange, previewUrl],
  )

  const handleImageDelete = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setPreivewUrl(null)
    setFile(null)
    onChange(undefined)
  }, [previewUrl, onChange])

  return (
    <div className="flex items-center gap-6">
      <Avatar className="size-20 border-2 border-background">
        <AvatarImage
          src={
            previewUrl ||
            user?.image ||
            `https://api.dicebear.com/9.x/glass/svg?seed=${user?.name}`
          }
        />
      </Avatar>

      <FileUpload
        accept="image/*"
        maxFiles={1}
        maxSize={2 * 1024 * 1024}
        className="flex-1"
        value={file ? [file] : []}
        onValueChange={handleImageUpload}
      >
        <FileUploadDropzone>
          <div className="flex flex-col items-center justify-center gap-1 text-center">
            <div className="flex items-center justify-center rounded-full border p-2.5">
              <ImageIcon />
            </div>
            <p className="text-sm">Drag and drop the image here</p>
            <p className="text-xs text-muted-foreground">
              or click to browse (max 2MB)
            </p>
          </div>
          <FileUploadTrigger asChild>
            <Button variant={'outline'}>Select Image</Button>
          </FileUploadTrigger>
        </FileUploadDropzone>
        {file && (
          <FileUploadList>
            <FileUploadItem value={file}>
              <FileUploadItemPreview />
              <FileUploadItemMetadata />
              <FileUploadItemDelete asChild>
                <Button
                  variant={'destructive'}
                  size={'icon'}
                  onClick={handleImageDelete}
                >
                  <X />
                </Button>
              </FileUploadItemDelete>
            </FileUploadItem>
          </FileUploadList>
        )}
      </FileUpload>
    </div>
  )
}

export default UserImage
