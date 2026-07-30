import { memo } from 'react'
import { VideoNodeTemplate } from '../video-node-template'
import { googleVideoModels } from './googleVideoModels'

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
import { Switch } from '#/components/ui/switch'
import { Field, FieldLabel } from '#/components/ui/field'

import { type NodeProps, useReactFlow } from '@xyflow/react'
import { useNodeData } from '../../image-output/hooks/use-nodedata'
import { Spinner } from '#/components/ui/spinner'
import { calculateVideoCredits } from '#/features/dashboard/lib/credits'
import type { VideoModel } from '../type'
import { Slider } from '#/components/ui/slider'
import { useExecuteNode } from '#/features/dashboard/hooks/use-projects'
import { useParams } from '@tanstack/react-router'
import { executeProject } from '#/features/dashboard/data/project'

type GoogleVideoNodeProps = {
  selectedModelId: string
  withAudio: boolean
  duration: number
  resolution: '720p' | '1080p' | '4k'
  aspectRatio: string

  videoUrl: string | null
}

export const GoogleVideoNode = memo(({ data, id }: NodeProps) => {
  const status = data.generationStatus as JobStatus
  const downloadVideo = useVideoDownload()

  const executeNode = useExecuteNode()

  const { projectId } = useParams({ strict: false }) as { projectId: string }

  const { setEdges } = useReactFlow()

  const [nodeData, setNodeData] = useNodeData<GoogleVideoNodeProps>(id, {
    selectedModelId: googleVideoModels[0].id,
    resolution: '720p',
    aspectRatio: '16:9',
    videoUrl: null,
    duration: googleVideoModels[0].durationOptions![0],
    withAudio: false,
    ...(data as Partial<GoogleVideoNodeProps>),
  })
  const handleModelChange = (val: string) => {
    const newModel = googleVideoModels.find((model) => model.id === val)
    if (!newModel) return

    const getDefaultDuration = (model: VideoModel): number => {
      if (model.durationOptions) return model.durationOptions[0]
      if (model.durationRange) return model.durationRange.min
      return 4
    }

    const isDurationValid = newModel.durationOptions
      ? newModel.durationOptions.includes(nodeData.duration)
      : newModel.durationRange
        ? nodeData.duration >= newModel.durationRange.min &&
          nodeData.duration <= newModel.durationRange.max
        : false

    setEdges((edges) =>
      edges.filter((edge) => {
        if (edge.target !== id) return true
        if (edge.targetHandle === 'target-image')
          return !!newModel.imageToVideoId
        if (edge.targetHandle === 'target-video')
          return !!newModel.firstLastFrameToVideoId
        if (
          edge.targetHandle === 'target-first-frame' ||
          edge.targetHandle === 'target-last-frame'
        ) {
          return !!newModel.firstLastFrameToVideoId
        }

        return true
      }),
    )

    setNodeData({
      selectedModelId: val || nodeData.selectedModelId,
      duration: isDurationValid
        ? nodeData.duration
        : getDefaultDuration(newModel) || nodeData.duration,
    })
  }

  const selectedModel = googleVideoModels.find(
    (model) => model.id === nodeData.selectedModelId,
  )

  if (!selectedModel) throw new Error('Please select a model')

  const cost = calculateVideoCredits(selectedModel, {
    duration: nodeData.duration,
    withAudio: nodeData.withAudio,
    resolution: nodeData.resolution,
  })

  const aspectRatio = nodeData.aspectRatio.replace(':', '/')

  const handleDownload = () => {
    if (!nodeData.videoUrl) return
    downloadVideo.mutate(nodeData.videoUrl)
  }

  return (
    <VideoNodeTemplate
      className={`w-100 transition-colors duration-300 ${status === 'FAILED' && 'ring-2 ring-destructive'} `}
      onExecute={() => executeNode.mutate({ nodeId: id, projectId })}
      executeLoading={executeNode.isPending}
      executeDisabled={executeNode.isPending}
      cost={cost}
      selectedModel={selectedModel}
      id={id}
      onDownload={handleDownload}
      contentDisabled={
        !nodeData.videoUrl || downloadVideo.isPending || status !== 'COMPLETED'
      }
      loading={downloadVideo.isPending}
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
              {googleVideoModels.map((model) => (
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
              setNodeData({ aspectRatio: val as '16:9' | '9:16' })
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
          {selectedModel.withAudio && (
            <Field orientation="horizontal" className="w-fit">
              <FieldLabel className="text-" htmlFor={`audio-switch-${id}`}>
                Audio
              </FieldLabel>
              <Switch
                size="default"
                id={`audio-switch-${id}`}
                checked={nodeData.withAudio}
                onCheckedChange={(val) => setNodeData({ withAudio: val })}
              />
            </Field>
          )}

          {selectedModel.durationOptions ? (
            <Select
              value={String(nodeData.duration)}
              onValueChange={(val) =>
                setNodeData({
                  duration: Number(val) as typeof nodeData.duration,
                })
              }
            >
              <SelectTrigger className="w-1/2">
                <SelectValue>{nodeData.duration}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {selectedModel.durationOptions.map((dur) => (
                    <SelectItem key={dur} value={String(dur)}>
                      {dur}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          ) : (
            selectedModel.durationRange && (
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
            )
          )}
        </div>
      </div>
    </VideoNodeTemplate>
  )
})

GoogleVideoNode.displayName = 'GoogleVideoNode'
