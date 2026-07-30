import { memo } from 'react'
import { ImageNodeTemplate } from '../image-node-template'
import { calculateImageCredits } from '#/features/dashboard/lib/credits'
import { xaiModels } from './xaiModels'
import { Image } from '@unpic/react'
import { ImageOffIcon } from 'lucide-react'
import { CircleAlert } from 'lucide-react'
import type { JobStatus } from '#/generated/prisma/enums'
import { useImageDownload } from '../hooks/use-download'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { type NodeProps, useReactFlow } from '@xyflow/react'
import { useNodeData } from '../hooks/use-nodedata'
import { Spinner } from '#/components/ui/spinner'

import { useExecuteNode } from '#/features/dashboard/hooks/use-projects'
import { useParams } from '@tanstack/react-router'

type XaiNodeData = {
  selectedModelId: string
  resolution: '1k' | '2k' | '4k'
  aspectRatio: string
  imageUrl: string | null
}

export const XaiImageNode = memo(({ id, data }: NodeProps) => {
  const { setEdges } = useReactFlow()
  const [nodeData, setNodeData] = useNodeData<XaiNodeData>(id, {
    selectedModelId: xaiModels[0].id,
    resolution: '1k',
    aspectRatio: '1:1',
    imageUrl: null,
    ...(data as Partial<XaiNodeData>),
  })

  const downloadImage = useImageDownload()
  const executeNode = useExecuteNode()
  const { projectId } = useParams({ strict: false }) as { projectId: string }

  const status = data.generationStatus as JobStatus

  const selectedModel = xaiModels.find(
    (model) => model.id === nodeData.selectedModelId,
  )

  if (!selectedModel) throw new Error('Please select a model')

  const handleModelChange = (val: string) => {
    const newModel = xaiModels.find((model) => model.id === val)
    if (newModel && !newModel.editId) {
      setEdges((edges) =>
        edges.filter(
          (edge) =>
            !(edge.target === id && edge.targetHandle === 'target-image'),
        ),
      )
    }
    setNodeData({ selectedModelId: val })
  }

  const cost = calculateImageCredits(selectedModel, {
    resolution: nodeData.resolution,
  })

  const [w, h] = nodeData.aspectRatio.split(':').map(Number)
  const unipicRatio = w / h
  const aspectRatio = nodeData.aspectRatio.replace(':', '/')

  const handleDownload = () => {
    if (!nodeData.imageUrl) return
    downloadImage.mutate(nodeData.imageUrl)
  }

  return (
    <ImageNodeTemplate
      onExecute={() => {
        executeNode.mutate({ nodeId: id, projectId })
      }}
      executeDisabled={executeNode.isPending}
      executeLoading={executeNode.isPending}
      className={`w-100 transition-colors duration-300 ${status === 'FAILED' && 'ring-2 ring-destructive'} `}
      cost={cost}
      selectedModel={selectedModel}
      id={id}
      onDownload={handleDownload}
      contentDisabled={
        !nodeData.imageUrl || downloadImage.isPending || status !== 'COMPLETED'
      }
      loading={downloadImage.isPending}
    >
      <div className="flex flex-col gap-2">
        <div>
          {status === 'PENDING' ? (
            <div
              className=" flex flex-col items-center justify-center space-y-2"
              style={{ aspectRatio }}
            >
              <Spinner className="w-8 h-8 text-muted-foreground animate-spin" />
              <p className="text-muted-foreground text-xs">Generating...</p>
            </div>
          ) : status === 'FAILED' ? (
            <div
              className=" flex flex-col items-center justify-center space-y-2"
              style={{ aspectRatio }}
            >
              <CircleAlert className="w-8 h-8 text-destructive" />
              <p className="text-destructive text-xs">
                Failed to generate image.
              </p>
            </div>
          ) : nodeData.imageUrl ? (
            <Image
              width={400}
              aspectRatio={unipicRatio}
              src={nodeData.imageUrl as string}
              alt={`${selectedModel.modelName} generated image`}
              layout="constrained"
              className="nodrag object-cover"
            />
          ) : (
            <div
              style={{ aspectRatio }}
              className="flex flex-col items-center justify-center gap-2 border border-dashed"
            >
              <ImageOffIcon className="w-8 h-8 text-muted-foreground" />
              <span className="text-muted-foreground text-xs">
                No Image Created
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-col items-center gap-2">
          <Select value={selectedModel.id} onValueChange={handleModelChange}>
            <SelectTrigger className="w-full">
              <SelectValue>{selectedModel.modelName}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {xaiModels.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.modelName}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <div className="flex items-center w-full gap-2">
            {selectedModel.resolutionOptions && (
              <Select
                value={nodeData.resolution}
                onValueChange={(val) =>
                  setNodeData({ resolution: val as typeof nodeData.resolution })
                }
              >
                <SelectTrigger className="w-1/2">
                  <SelectValue>{nodeData.resolution}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {(
                      Object.keys(
                        selectedModel.resolutionOptions,
                      ) as (typeof nodeData.resolution)[]
                    ).map((res) => (
                      <SelectItem key={res} value={res}>
                        {res}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}

            {selectedModel.aspectRatios && (
              <Select
                value={nodeData.aspectRatio}
                onValueChange={(val) =>
                  setNodeData({
                    aspectRatio: val as typeof nodeData.aspectRatio,
                  })
                }
              >
                <SelectTrigger className="w-1/2">
                  <SelectValue>{nodeData.aspectRatio}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {selectedModel.aspectRatios.map((ratio) => (
                      <SelectItem key={ratio} value={ratio}>
                        {ratio}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </div>
    </ImageNodeTemplate>
  )
})

XaiImageNode.displayName = 'XaiImageNode'
