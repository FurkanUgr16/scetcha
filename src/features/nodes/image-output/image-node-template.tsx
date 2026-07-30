import { BaseHandle } from '#/components/base-handle'
import {
  BaseNode,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
  BaseNodeContent,
  BaseNodeFooter,
} from '#/components/base-node'
import { Image, Type } from 'lucide-react'

import { useUpdateNodeInternals, Position } from '@xyflow/react'
import { useEffect } from 'react'
import { Button } from '#/components/ui/button'
import { Download } from 'lucide-react'
import { Spinner } from '#/components/ui/spinner'
import type { ImageModel } from './type'
import { Play } from 'lucide-react'

type ImageNodeTemplateProps = {
  id: string
  children: React.ReactNode
  selectedModel: ImageModel
  cost: number
  className?: string
  onDownload: () => void
  contentDisabled: boolean
  onExecute: () => void
  executeDisabled: boolean
  executeLoading: boolean
  loading: boolean
}

export const ImageNodeTemplate = ({
  id,
  children,
  className,
  selectedModel,
  cost,
  onDownload,
  contentDisabled,
  loading,
  onExecute,
  executeDisabled,
  executeLoading,
}: ImageNodeTemplateProps) => {
  const updateNodeInternals = useUpdateNodeInternals()

  // reset edge after the model selection
  useEffect(() => {
    updateNodeInternals(id)
  }, [updateNodeInternals, id, selectedModel.editId])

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
          id="source-image"
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -right-6! top-4! transition-colors `hover:border-primary!"
          isValidConnection={(connection) =>
            connection.targetHandle === 'target-image'
          }
        >
          <Image className="w-4 h-4 text-muted-foreground pointer-events-none" />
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
            connection.sourceHandle === 'source-image' && !!selectedModel.editId
          }
        >
          <Image className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>
      </BaseNodeContent>
      <BaseNodeFooter className="items-end!">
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
