import {
  BaseNode,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
  BaseNodeContent,
} from '#/components/base-node'
import { BaseHandle } from '#/components/base-handle'
import { memo, useCallback } from 'react'
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadDropzoneIcon,
  FileUploadTitle,
  FileUploadDescription,
} from '#/components/ui/file-upload'
import { Position, type NodeProps } from '@xyflow/react'
import { Image as ImageIcon, Trash2 } from 'lucide-react'
import { Image } from '@unpic/react'
import { Button } from '#/components/ui/button'
import {
  useUploadReferenceImage,
  useDeleteReferenceImage,
} from '#/features/dashboard/hooks/use-reference-image'
import { toast } from 'sonner'
import { Spinner } from '#/components/ui/spinner'
import { Separator } from '#/components/ui/separator'
import { useNodeData } from '../image-output/hooks/use-nodedata'
import { CircleCheckBig } from 'lucide-react'
import type { JobStatus } from '#/generated/prisma/enums'

type ReferenceImageNodeData = {
  imageUrl: string | null
  imageName: string | null
  imageSize: number | null
  imagePath: string | null
}

export const ReferenceImageNode = memo(({ id, data }: NodeProps) => {
  const [nodeData, setNodeData] = useNodeData<ReferenceImageNodeData>(id, {
    imageUrl: null,
    imageName: null,
    imageSize: null,
    imagePath: null,
    ...(data as Partial<ReferenceImageNodeData>),
  })

  const uploadImage = useUploadReferenceImage()
  const deleteImage = useDeleteReferenceImage()

  const handleImageSave = useCallback(
    ([file]: File[]) => {
      if (!file) return

      uploadImage.mutate(
        {
          nodeId: id,
          file,
        },
        {
          onSuccess: ({ url, name, size, path }) => {
            setNodeData({
              imageUrl: url,
              imageName: name,
              imageSize: size,
              imagePath: path,
            })
          },
          onError: (error) => {
            toast.error(error.message)
            setNodeData({
              imageUrl: null,
              imageName: null,
              imageSize: null,
              imagePath: null,
            })
          },
        },
      )
    },
    [id, uploadImage, setNodeData],
  )

  const handleImageDelete = useCallback(() => {
    deleteImage.mutate(id, {
      onSuccess: () => {
        setNodeData({
          imageUrl: null,
          imageName: null,
          imageSize: null,
          imagePath: null,
        })
      },
      onError: (error) => {
        toast.error(error.message)
      },
    })
  }, [id, deleteImage, setNodeData])

  const status = data.generationStatus as JobStatus

  return (
    <BaseNode
      className={`min-w-75 transition-colors duration-300 ${status === 'COMPLETED' && 'ring-2 ring-green-500'}`}
    >
      <BaseNodeHeader>
        <BaseNodeHeaderTitle>Reference Image</BaseNodeHeaderTitle>
        {status === 'PENDING' ? (
          <Spinner className="w-8 h-8 text-muted-foreground animate-spin" />
        ) : (
          status === 'COMPLETED' && (
            <CircleCheckBig className="w-8 h-8 text-green-500" />
          )
        )}
      </BaseNodeHeader>
      <BaseNodeContent>
        <FileUpload
          key={id}
          onFileChange={({ acceptedFiles, rejectedFiles }) => {
            if (rejectedFiles.length > 0) {
              console.error(rejectedFiles)
              const errorMessage = rejectedFiles[0].errors[0].replace(/_/g, ' ')
              toast.error(errorMessage)

              return
            }
            handleImageSave(acceptedFiles)
          }}
          accept="image/png,image/jpeg"
          maxFiles={1}
          maxFileSize={5 * 1024 * 1024}
          disabled={uploadImage.isPending}
        >
          {nodeData?.imageUrl ? (
            <div className="flex flex-col justify-center gap-2">
              {uploadImage.isPending ? (
                <Spinner className="animate-spin" />
              ) : (
                <Image
                  src={nodeData.imageUrl as string}
                  width={300}
                  height={300}
                  layout="constrained"
                  alt={(nodeData.imageUrl as string) || 'reference image'}
                  className="nodrag"
                />
              )}
              <Separator />
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex flex-col flex-1 min-w-0">
                  <p
                    className="text-sm truncate block"
                    title={nodeData?.imageName as string}
                  >
                    {nodeData?.imageName as string}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {((nodeData?.imageSize as number) / 1024).toFixed(1)}KB
                  </p>
                </div>
                <Button
                  size={'icon-sm'}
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
              <FileUploadDropzoneIcon />
              <FileUploadTitle>Drag and drop the image here</FileUploadTitle>
              <FileUploadDescription>
                or click to browse (max 5MB)
              </FileUploadDescription>
            </FileUploadDropzone>
          )}
        </FileUpload>

        <BaseHandle
          type="source"
          position={Position.Right}
          id="source-image"
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center !-right-6 !top-4  transition-colors hover:!border-primary"
          isValidConnection={(connection) =>
            connection.targetHandle === 'target-image'
          }
        >
          <ImageIcon className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>
      </BaseNodeContent>
    </BaseNode>
  )
})

ReferenceImageNode.displayName = 'ReferenceImageNode'
