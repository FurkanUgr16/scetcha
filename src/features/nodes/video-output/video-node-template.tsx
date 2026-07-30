import { useEffect } from 'react'
import { useUpdateNodeInternals, Position } from '@xyflow/react'
import { Type, Image, Clapperboard, Film, Video } from 'lucide-react'
import { BaseHandle } from '#/components/base-handle'
import {
  BaseNode,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
  BaseNodeContent,
  BaseNodeFooter,
} from '#/components/base-node'
import type { VideoModel } from './type'
import { Download } from 'lucide-react'
import { Spinner } from '#/components/ui/spinner'
import { Button } from '#/components/ui/button'

import { Play } from 'lucide-react'

type VideoNodeTemplateProps = {
  id: string
  children: React.ReactNode
  selectedModel: VideoModel
  cost: number
  className?: string
  onDownload: () => void
  contentDisabled: boolean
  onExecute: () => void
  executeDisabled: boolean
  executeLoading: boolean
  loading: boolean
}

export const VideoNodeTemplate = ({
  id,
  children,
  selectedModel,
  cost,
  className,
  onDownload,
  contentDisabled,
  loading,
  onExecute,
  executeDisabled,
  executeLoading,
}: VideoNodeTemplateProps) => {
  const updateNodeInternals = useUpdateNodeInternals()

  useEffect(() => {
    if (!id) return
    updateNodeInternals(id)
  }, [
    id,
    updateNodeInternals,
    selectedModel.imageToVideoId,
    selectedModel.firstLastFrameToVideoId,
    selectedModel.extendVideoId,
  ])

  return (
    <BaseNode className={className}>
      <BaseNodeHeader>
        <BaseNodeHeaderTitle>
          <div className="flex items-center justify-between gap-4">
            <span>{selectedModel.modelName}</span>
            <span className="text-sm">{Math.round(cost)} Credits</span>
          </div>
        </BaseNodeHeaderTitle>
      </BaseNodeHeader>
      <BaseNodeContent>
        {children}
        <BaseHandle
          type="source"
          position={Position.Right}
          id="source-video"
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -right-6! top-4! transition-colors hover:border-primary!"
          isValidConnection={(connection) =>
            connection.targetHandle === 'target-video'
          }
        >
          <Video className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>

        <BaseHandle
          type="target"
          position={Position.Left}
          id="target-text"
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -left-6! top-4! transition-colors hover:border-primary!"
          isValidConnection={(connection) =>
            connection.sourceHandle === 'source-text'
          }
        >
          <Type className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>

        <BaseHandle
          type="target"
          position={Position.Left}
          id="target-image"
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -left-6! top-auto! mt-2! transition-colors hover:border-primary!"
          isValidConnection={(connection) =>
            connection.sourceHandle === 'source-image' &&
            !!selectedModel.imageToVideoId
          }
        >
          <Image className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>

        {/*
           activate this when  can access the video metadata and reference video is available

           <BaseHandle
          type="target"
          position={Position.Left}
          id="target-video"
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -left-6! top-[50%]! transition-colors hover:border-primary!"
          isValidConnection={(connection) =>
            connection.sourceHandle === 'source-extend-video' &&
            !!selectedModel.extendVideoId
          }
        >
          <Video className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>*/}

        {selectedModel.firstLastFrameToVideoId && (
          <>
            <BaseHandle
              type="target"
              position={Position.Left}
              id="target-first-frame"
              className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -left-6! top-[80%]! mt-2! transition-colors hover:border-primary!"
              isValidConnection={(connection) =>
                connection.sourceHandle === 'source-first-frame' &&
                !!selectedModel.firstLastFrameToVideoId
              }
            >
              <Clapperboard className="w-4 h-4 text-muted-foreground pointer-events-none" />
            </BaseHandle>

            <BaseHandle
              type="target"
              position={Position.Left}
              id="target-last-frame"
              className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -left-6! top-[90%]! mt-2! transition-colors hover:border-primary!"
              isValidConnection={(connection) =>
                connection.sourceHandle === 'source-last-frame' &&
                !!selectedModel.firstLastFrameToVideoId
              }
            >
              <Film className="w-4 h-4 text-muted-foreground pointer-events-none" />
            </BaseHandle>
          </>
        )}
      </BaseNodeContent>
      <BaseNodeFooter>
        <div className="flex items-center justify-between w-full">
          <Button
            className="flex items-center gap-2"
            variant="outline"
            disabled={contentDisabled}
            onClick={onDownload}
          >
            {loading ? (
              <>
                <Spinner className="w-4 h-4 animate-spin" />
                <span>Loading...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download</span>
              </>
            )}
          </Button>

          <Button
            size={'default'}
            disabled={executeDisabled}
            onClick={onExecute}
          >
            {executeLoading ? (
              <>
                <Spinner className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Execute Node</span>
              </>
            )}
          </Button>
        </div>
      </BaseNodeFooter>
    </BaseNode>
  )
}
