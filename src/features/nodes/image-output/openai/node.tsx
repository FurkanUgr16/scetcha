import { memo } from 'react'
import { ImageNodeTemplate } from '../image-node-template'
import { calculateImageCredits } from '#/features/dashboard/lib/credits'
import { openAiModels } from './openaiModels'
import { Image } from '@unpic/react'
import { ImageOffIcon } from 'lucide-react'
import { CircleAlert } from 'lucide-react'
import { type NodeProps, useReactFlow } from '@xyflow/react'
import { useNodeData } from '../hooks/use-nodedata'
import { Spinner } from '#/components/ui/spinner'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Input } from '#/components/ui/input'
import type { JobStatus } from '#/generated/prisma/enums'
import { useImageDownload } from '../hooks/use-download'

import { useExecuteNode } from '#/features/dashboard/hooks/use-projects'
import { useParams } from '@tanstack/react-router'

const PRESET_DIMENSIONS: Record<string, { width: number; height: number }> = {
  square_hd: { width: 2048, height: 2048 },
  square: { width: 1024, height: 1024 },
  portrait_4_3: { width: 768, height: 1024 },
  portrait_16_9: { width: 576, height: 1024 },
  landscape_4_3: { width: 1024, height: 768 },
  landscape_16_9: { width: 1024, height: 576 },
  auto: { width: 1024, height: 1024 },
}

const SIZE_OPTION_LABELS: Record<string, string> = {
  square_hd: 'Square HD',
  square: 'Square',
  portrait_4_3: 'Portrait 3:4',
  portrait_16_9: 'Portrait 9:16',
  landscape_4_3: 'Landscape 4:3',
  landscape_16_9: 'Landscape 16:9',
  auto: 'Auto',
  custom: 'Custom',
}

export type SizeOption = keyof typeof PRESET_DIMENSIONS | 'custom'

type OpenAiNodeData = {
  selectedModelId: string
  sizeOption: SizeOption
  width: number
  height: number
  quality: 'low' | 'medium' | 'high'

  imageUrl: string | null
}

export const getResolutionConst = (w: number, h: number) => {
  const maxEdge = Math.max(w, h)
  if (maxEdge <= 1024) return '1k'
  if (maxEdge <= 2560) return '2k'
  return '4k'
}

export const OpenAiImageNode = memo(({ data, id }: NodeProps) => {
  const status = data.generationStatus as JobStatus
  const { setEdges } = useReactFlow()

  const [nodeData, setNodeData] = useNodeData<OpenAiNodeData>(id, {
    selectedModelId: openAiModels[0].id,
    sizeOption: 'default',
    width: 1024,
    height: 1024,
    quality: 'high',
    imageUrl: null,
    ...(data as Partial<OpenAiNodeData>),
  })

  const downloadImage = useImageDownload()
  const executeNode = useExecuteNode()
  const { projectId } = useParams({ strict: false }) as { projectId: string }

  const handleSizeOptionChange = (val: SizeOption) => {
    const option = val as SizeOption
    if (option !== 'custom' && option !== 'auto') {
      const dimensions = PRESET_DIMENSIONS[option]
      setNodeData({
        sizeOption: option,
        width: dimensions.width,
        height: dimensions.height,
      })
    }
    setNodeData({ sizeOption: option })
  }

  const handleModelChange = (val: string) => {
    const newModel = openAiModels.find((m) => m.id === val)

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

  const selectedModel = openAiModels.find(
    (m) => m.id === nodeData.selectedModelId,
  )
  if (!selectedModel) throw new Error('Please select a model')

  const cost = calculateImageCredits(selectedModel, {
    resolution: getResolutionConst(nodeData.width, nodeData.height),
    quality: nodeData.quality,
  })

  const unipicRatio = nodeData.width / nodeData.height
  const aspectRatio = `${nodeData.width} / ${nodeData.height}`

  const toCapitalize = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  const getSizeLabel = (option: string) => SIZE_OPTION_LABELS[option] ?? option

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

        <div className="flex flex-col justify-center gap-2">
          <Select value={selectedModel.id} onValueChange={handleModelChange}>
            <SelectTrigger className="w-full">
              <SelectValue>{selectedModel.modelName}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {openAiModels.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.modelName}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col justify-center gap-2">
          <Select
            value={nodeData.quality}
            onValueChange={(val) =>
              setNodeData({ quality: val as 'low' | 'medium' | 'high' })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {toCapitalize(nodeData.quality)} Quality
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {['low', 'medium', 'high'].map((q) => (
                  <SelectItem key={q} value={q}>
                    {toCapitalize(q)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center w-full gap-2">
          <Select
            value={nodeData.sizeOption}
            onValueChange={handleSizeOptionChange}
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {toCapitalize(getSizeLabel(nodeData.sizeOption))}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {Object.keys(PRESET_DIMENSIONS).map((option) => (
                  <SelectItem key={option} value={option}>
                    {getSizeLabel(option)}
                  </SelectItem>
                ))}
                <SelectItem key="custom" value="custom">
                  Custom
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1 w-full">
            <Input
              type="number"
              value={nodeData.width}
              disabled={nodeData.sizeOption !== 'custom'}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 0
                setNodeData({ width: val })
              }}
            />
            <Input
              type="number"
              value={nodeData.height}
              disabled={nodeData.sizeOption !== 'custom'}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 0
                setNodeData({ height: val })
              }}
            />
          </div>
        </div>
      </div>
    </ImageNodeTemplate>
  )
})

OpenAiImageNode.displayName = 'OpenAiImageNode'
