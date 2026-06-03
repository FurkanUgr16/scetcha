import {
  BaseNode,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
  BaseNodeContent,
} from '#/components/base-node'
import { BaseHandle } from '#/components/base-handle'
import { memo, useCallback, useState, useEffect } from 'react'
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
} from '#/components/ui/file-upload'
import { Position, useReactFlow, type NodeProps } from '@xyflow/react'
import { ImageOff, Image as ImageIcon, Trash2 } from 'lucide-react'
import { Image } from '@unpic/react'
import { Button } from '#/components/ui/button'
import {
  useUploadReferenceImage,
  useDeleteReferenceImage,
  // useSuspenseGetReferenceImage,
} from '#/features/dashboard/hooks/use-reference-image'
import { toast } from 'sonner'
import { Spinner } from '#/components/ui/spinner'
import { Separator } from '#/components/ui/separator'

export const ReferenceImageNode = memo(({ id, data }: NodeProps) => {
  const { updateNodeData } = useReactFlow()
  const [file, setFile] = useState<File | null>(null)
  //const { data: image } = useSuspenseGetReferenceImage(id)

  const uploadImage = useUploadReferenceImage()
  const deleteImage = useDeleteReferenceImage()

  const handleImageSave = useCallback(
    ([file]: File[]) => {
      if (!file) return

      setFile(file)
      uploadImage.mutate(
        {
          nodeId: id,
          file,
        },
        {
          onSuccess: ({ url, name, size }) => {
            updateNodeData(id, {
              imageUrl: url,
              imageName: name,
              imageSize: size,
            })
          },
          onError: (error) => {
            toast.error(error.message)
            updateNodeData(id, { imageUrl: null })
            setFile(null)
          },
        },
      )
    },
    [id, uploadImage, updateNodeData],
  )

  const handleImageDelete = useCallback(() => {
    deleteImage.mutate(id, {
      onSuccess: () => {
        updateNodeData(id, { imageUrl: null })
        setFile(null)
      },
      onError: (error) => toast.error(error.message),
    })
  }, [id, deleteImage, updateNodeData])

  return (
    <BaseNode>
      <BaseNodeHeader>
        <BaseNodeHeaderTitle>Reference Image</BaseNodeHeaderTitle>
      </BaseNodeHeader>
      <BaseNodeContent>
        <FileUpload
          accept="image/*"
          maxFiles={1}
          onValueChange={handleImageSave}
          value={file ? [file] : []}
          maxSize={5 * 1024 * 1024}
        >
          {data?.imageUrl ? (
            <div className="flex flex-col justify-center gap-2">
              {uploadImage.isPending ? (
                <Spinner className="animate-spin" />
              ) : (
                <Image
                  src={data.imageUrl as string}
                  width={200}
                  height={200}
                  layout="constrained"
                  alt={data.imageUrl as string}
                  className="nodrag"
                />
              )}
              <Separator />

              <div className="flex justify-between items-center">
                <div className="flex flex-col justify-center gap-1">
                  <span className="truncate text-sm">
                    {data?.imageName as string}
                  </span>
                  <span className="truncate text-sm">
                    {((data?.imageSize as number) / 1024).toFixed(1)} KB
                  </span>
                </div>
                <Button
                  size={'icon'}
                  variant={'destructive'}
                  onClick={handleImageDelete}
                  disabled={uploadImage.isPending || deleteImage.isPending}
                >
                  {deleteImage.isPending ? (
                    <Spinner className="animate-spin" />
                  ) : (
                    <Trash2 />
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <FileUploadDropzone>
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="flex items-center justify-center">
                  <ImageOff />
                </div>
                <p className="text-sm">No image found</p>
                <p className="text-muted-foreground text-sm">
                  Drag & drop or click to upload (Max 5MB)
                </p>
              </div>
            </FileUploadDropzone>
          )}
        </FileUpload>

        <BaseHandle
          type="source"
          position={Position.Right}
          id={'main'}
          className="!w-8 !h-8 !bg-background !border-2 !border-border flex items-center justify-center !-right-6 !top-4  transition-colors hover:!border-primary"
        >
          <ImageIcon className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>
      </BaseNodeContent>
    </BaseNode>
  )
})

ReferenceImageNode.displayName = 'ReferenceImageNode'
