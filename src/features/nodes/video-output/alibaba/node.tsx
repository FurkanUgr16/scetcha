import { memo } from 'react'
import { VideoNodeTemplate } from '../video-node-template'
import { alibabaVideoModels } from './alibabaVideoModels'

import { CircleAlert, CameraOff } from 'lucide-react'
import type { JobStatus } from '#/generated/prisma/enums'
import { useVideoDownload } from '../../image-output/hooks/use-download'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'

import { type NodeProps, useReactFlow } from '@xyflow/react'
import { useNodeData } from '../../image-output/hooks/use-nodedata'
import { Spinner } from '#/components/ui/spinner'
import { calculateVideoCredits } from '#/features/dashboard/lib/credits'
import { Slider } from '#/components/ui/slider'
import { useExecuteNode } from '#/features/dashboard/hooks/use-projects'
import { useParams } from '@tanstack/react-router'

type AlibabaVideoNodeProps = {
  selectedModelId: string
  duration: number
  resolution: '720p' | '1080p'
  aspectRatio: string
  videoUrl: string | null
}

export const AlibabaVideoNode = memo(({ data, id }: NodeProps) => {
  const status = data.generationStatus as JobStatus
  const downloadVideo = useVideoDownload()
  const executeNode = useExecuteNode()
  const { projectId } = useParams({ strict: false }) as { projectId: string }

  const { setEdges } = useReactFlow()

  const [nodeData, setNodeData] = useNodeData<AlibabaVideoNodeProps>(id, {
    selectedModelId: alibabaVideoModels[0].id,
    duration: 10,
    resolution: '720p',
    aspectRatio: alibabaVideoModels[0].aspectRatios?.[0] ?? '16:9',
    videoUrl: null,
    ...(data as Partial<AlibabaVideoNodeProps>),
  })

  const handleModelChange = (val: string) => {
    const newModel = alibabaVideoModels.find((model) => model.id === val)
    if (!newModel) return

    setEdges((edges) =>
      edges.filter((edge) => {
        if (edge.target === id) return true

        if (edge.targetHandle === 'target-image') {
          return !!newModel.imageToVideoId
        }
        if (edge.targetHandle === 'target-video') {
          return !!newModel.extendVideoId
        }

        return true
      }),
    )
    setNodeData({ selectedModelId: val })
  }

  const selectedModel = alibabaVideoModels.find(
    (model) => model.id === nodeData.selectedModelId,
  )

  if (!selectedModel) throw new Error('Please select a model')

  const cost = calculateVideoCredits(selectedModel, {
    duration: nodeData.duration,
    resolution: nodeData.resolution,
  })

  const handleDownload = () => {
    if (!nodeData.videoUrl) return
    downloadVideo.mutate(nodeData.videoUrl)
  }

  const aspectRatio = nodeData.aspectRatio.replace(':', '/')

  return (
    <VideoNodeTemplate
      id={id}
      onExecute={() => {
        executeNode.mutate({ nodeId: id, projectId })
      }}
      executeDisabled={executeNode.isPending}
      executeLoading={executeNode.isPending}
      cost={cost}
      selectedModel={selectedModel}
      onDownload={handleDownload}
      contentDisabled={
        !nodeData.videoUrl || downloadVideo.isPending || status !== 'COMPLETED'
      }
      loading={downloadVideo.isPending}
      className={`w-100 transition-colors duration-300 ${status === 'FAILED' && 'ring-2 ring-destructive'} `}
    >
      <div className="flex flex-col gap-2">
        <div>
          {status === 'PENDING' ? (
            <div
              style={{ aspectRatio }}
              className="flex flex-col items-center justify-center space-y-2"
            >
              <Spinner className="w-8 h-8 text-muted-foreground animate-spin" />
              <p className="text-muted-foreground text-xs">Generating...</p>
            </div>
          ) : status === 'FAILED' ? (
            <div
              className="flex flex-col items-ceitems-center justify-center space-y-2"
              style={{ aspectRatio }}
            >
              <CircleAlert className="w-8 h-8 text-destructive" />
              <p className="text-destructive text-xs">
                Failed to generate video
              </p>
            </div>
          ) : nodeData.videoUrl ? (
            <video
              controls
              src={nodeData.videoUrl as string}
              width={400}
              style={{ aspectRatio }}
              preload="none"
              playsInline
              className="nodrag object-cover"
            />
          ) : (
            <div
              style={{ aspectRatio }}
              className="flex flex-col items-center justify-center gap-2 border border-dashed"
            >
              <CameraOff className="w-8 h-8 text-muted-foreground" />
              <span className="text-muted-foreground text-xs">
                No Video Created
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-center gap-2">
        <Select value={selectedModel.id} onValueChange={handleModelChange}>
          <SelectTrigger className="w-full">
            <SelectValue>{selectedModel.modelName}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {alibabaVideoModels.map((model) => (
                <SelectItem key={model.id} value={model.id}>
                  {model.modelName}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <div className="flex items-center w-full gap-2">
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

          <Select
            value={nodeData.aspectRatio}
            onValueChange={(val) =>
              setNodeData({ aspectRatio: val as typeof nodeData.aspectRatio })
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
        </div>
        <div className="flex items-center justify-between gap-2">
          {selectedModel.durationRange && (
            <div className="flex items-center w-1/2 gap-3">
              <Slider
                min={selectedModel.durationRange.min}
                max={selectedModel.durationRange.max}
                defaultValue={[nodeData.duration]}
                step={1}
                onValueChange={([val]) => setNodeData({ duration: val })}
              />
              <div className="flex items-center gap-1 w-1/2 text-sm">
                <span>{nodeData.duration}</span>
                <span>sec</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </VideoNodeTemplate>
  )
})

AlibabaVideoNode.displayName = 'AlibabaVideoNode'
