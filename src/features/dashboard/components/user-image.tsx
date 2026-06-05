import { useState, useCallback } from 'react'
import { Trash2 } from 'lucide-react'
import { Avatar, AvatarImage } from '#/components/ui/avatar'
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadDropzoneIcon,
  FileUploadTitle,
  FileUploadHelper,
  FileUploadTrigger,
  FileUploadItemGroup,
  FileUploadItem,
  FileUploadItemPreview,
  FileUploadItemPreviewImage,
  FileUploadItemName,
  FileUploadItemSize,
  FileUploadItemDeleteTrigger,
} from '#/components/ui/file-upload'
import { useUser } from '../hooks/use-user'
import { Button } from '#/components/ui/button'

type UserImageProps = {
  onChange: (value: string | undefined) => void
}

const UserImage = ({ onChange }: UserImageProps) => {
  const { data: user } = useUser()
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)

  const handleImageUpload = useCallback(
    ([acceptedFiles]: File[]) => {
      if (!acceptedFiles) return
      setFile(acceptedFiles)
      if (previewUrl) URL.revokeObjectURL(previewUrl)

      setPreviewUrl(URL.createObjectURL(acceptedFiles))

      const reader = new FileReader()
      reader.onloadend = () => onChange(reader.result as string)
      reader.readAsDataURL(acceptedFiles)
    },
    [onChange, previewUrl],
  )

  const handleImageDelete = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    setFile(null)
    onChange(undefined)
  }, [previewUrl, onChange])

  return (
    <FileUpload
      accept="image/*"
      maxFiles={1}
      maxFileSize={2 * 1024 * 1024}
      className="flex-1 w-full flex flex-col gap-4"
      onFileChange={({ acceptedFiles }) => handleImageUpload(acceptedFiles)}
    >
      <div className="flex items-center gap-4">
        <Avatar className="size-20 border-2 border-background">
          <AvatarImage
            src={
              previewUrl ||
              user?.image ||
              `https://api.dicebear.com/9.x/glass/svg?seed=${user?.name}`
            }
          />
        </Avatar>
        <FileUploadDropzone className="flex-1">
          <FileUploadDropzoneIcon />
          <FileUploadTitle>Drag and drop the image here</FileUploadTitle>
          <FileUploadHelper>or click to browse (max 2MB)</FileUploadHelper>
          <FileUploadTrigger asChild>
            <Button variant="outline">Select Image</Button>
          </FileUploadTrigger>
        </FileUploadDropzone>
      </div>
      {file && previewUrl && (
        <div className="flex gap-4">
          <div className="size-20 shrink-0" />
          <FileUploadItemGroup className="flex-1">
            <FileUploadItem
              className="flex items-center justify-between"
              file={file}
            >
              <div className="flex gap-4">
                <FileUploadItemPreview className="size-20">
                  <FileUploadItemPreviewImage />
                </FileUploadItemPreview>
                <div className="flex flex-col ">
                  <FileUploadItemName />
                  <FileUploadItemSize />
                </div>
              </div>
              <FileUploadItemDeleteTrigger asChild>
                <Button
                  size={'icon-sm'}
                  variant={'destructive'}
                  onClick={handleImageDelete}
                >
                  <Trash2 />
                </Button>
              </FileUploadItemDeleteTrigger>
            </FileUploadItem>
          </FileUploadItemGroup>
        </div>
      )}
    </FileUpload>
  )
}

export default UserImage
