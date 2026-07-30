import { memo } from 'react'
import { VideoNodeTemplate } from '../video-node-template'
import { klingVideoModels } from './klingVideoModels'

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

type KlingVideoNodeProps = {
  selectedModelId: string
  duration: number
  aspectRatio: string
  videoUrl: string | null
}

export const KlingVideoNode = memo(({ id, data }: NodeProps) => {
  const status = data.generationStatus as JobStatus
  const downloadVideo = useVideoDownload()

  const executeNode = useExecuteNode()

  const { projectId } = useParams({ strict: false }) as { projectId: string }
  const { setEdges } = useReactFlow()

  const [nodeData, setNodeData] = useNodeData<KlingVideoNodeProps>(id, {
    selectedModelId: klingVideoModels[0].id,
    duration: 5,
    aspectRatio: '1:1',
    videoUrl: null,

    ...(data as Partial<KlingVideoNodeProps>),
  })

  const handleModelChange = (val: string) => {
    const newModel = klingVideoModels.find((model) => model.id === val)
    if (!newModel) return

    setEdges((edges) =>
      edges.filter((edge) => {
        if (edge.target !== id) return true

        if (edge.targetHandle === 'target-image')
          return !!newModel.imageToVideoId

        return true
      }),
    )
    setNodeData({ selectedModelId: val })
  }

  const selectedModel = klingVideoModels.find(
    (model) => model.id === nodeData.selectedModelId,
  )
  if (!selectedModel) throw new Error('Please select a model')

  const cost = calculateVideoCredits(selectedModel, {
    duration: nodeData.duration,
  })

  const aspectRatio = nodeData.aspectRatio.replace(':', '/')
  const handleDownload = () => {
    if (!nodeData.videoUrl) return
    downloadVideo.mutate(nodeData.videoUrl)
  }

  return (
    <VideoNodeTemplate
      id={id}
      onExecute={() => executeNode.mutate({ nodeId: id, projectId })}
      executeLoading={executeNode.isPending}
      executeDisabled={executeNode.isPending}
      className={`w-100 transition-colors duration-300 ${status === 'FAILED' && 'ring-2 ring-destructive'} `}
      selectedModel={selectedModel}
      cost={cost}
      onDownload={handleDownload}
      loading={downloadVideo.isPending}
      contentDisabled={
        !nodeData.videoUrl || status !== 'COMPLETED' || downloadVideo.isPending
      }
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
              {klingVideoModels.map((model) => (
                <SelectItem key={model.id} value={model.id}>
                  {model.modelName}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <div className="flex items-center w-full gap-2">
          <Select
            value={nodeData.aspectRatio}
            onValueChange={(val) =>
              setNodeData({ aspectRatio: val as '16:9' | '9:16' | '1:1' })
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
          {selectedModel.durationRange && (
            <div className="flex items-center w-1/2 gap-3">
              <Slider
                min={selectedModel.durationRange.min}
                max={selectedModel.durationRange.max}
                defaultValue={[nodeData.duration]}
                step={1}
                onValueChange={([val]) => setNodeData({ duration: val })}
              />
              <div className="flex items-center gap-1 text-sm">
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

KlingVideoNode.displayName = 'KlingVideoNode'
