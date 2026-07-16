import { BaseHandle } from '#/components/base-handle'
import {
  BaseNode,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
  BaseNodeContent,
  BaseNodeFooter,
} from '#/components/base-node'
import { ImageIcon, Type } from 'lucide-react'
import type { Model } from './type'
import { useUpdateNodeInternals } from '@xyflow/react'
import { useEffect } from 'react'
import { Position } from '@xyflow/react'
import { Button } from '#/components/ui/button'
import { Download } from 'lucide-react'
import { Spinner } from '#/components/ui/spinner'

type ImageNodeTemplateProps = {
  id: string
  children: React.ReactNode
  selectedModel: Model
  cost: number
  className?: string
  onDownload: () => void
  disabled: boolean
  loading: boolean
}

export const ImageNodeTemplate = ({
  id,
  children,
  className,
  selectedModel,
  cost,
  onDownload,
  disabled,
  loading,
}: ImageNodeTemplateProps) => {
  const updateNodeInternals = useUpdateNodeInternals()

  // reset edge after the model selection
  useEffect(() => {
    updateNodeInternals(id)
  }, [updateNodeInternals, id, selectedModel.modelType])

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
          <ImageIcon className="w-4 h-4 text-muted-foreground pointer-events-none" />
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
        {selectedModel.modelType === 'imageEdit' && (
          <BaseHandle
            type="target"
            position={Position.Left}
            id="target-image"
            className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -left-6! top-auto! mt-2! transition-colors hover:border-primary!"
            isValidConnection={(connection) =>
              connection.sourceHandle === 'source-image'
            }
          >
            <ImageIcon className="w-4 h-4 text-muted-foreground pointer-events-none" />
          </BaseHandle>
        )}
      </BaseNodeContent>
      <BaseNodeFooter className="items-end!">
        <Button
          className="flex items-center gap-2"
          variant="default"
          disabled={disabled}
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
      </BaseNodeFooter>
    </BaseNode>
  )
}
