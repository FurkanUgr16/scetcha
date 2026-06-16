import { BaseHandle } from '#/components/base-handle'
import {
  BaseNode,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
  BaseNodeContent,
  BaseNodeFooter,
} from '#/components/base-node'
import { ImageIcon, Type } from 'lucide-react'
import { Button } from '#/components/ui/button'
import type { Model } from './type'
import { useUpdateNodeInternals } from '@xyflow/react'
import { useEffect } from 'react'
import { Position } from '@xyflow/react'

type ImageNodeTemplateProps = {
  id: string
  children: React.ReactNode
  selectedModel: Model
  cost: number
  className?: string
}

export const ImageNodeTemplate = ({
  id,
  children,
  className,
  selectedModel,
  cost,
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
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center !-right-6 !top-4  transition-colors hover:!border-primary"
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
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center !-left-6 top-4! transition-colors hover:!border-primary"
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
            className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center !-left-6 !top-auto !mt-2 transition-colors hover:!border-primary"
            isValidConnection={(connection) =>
              connection.sourceHandle === 'source-image'
            }
          >
            <ImageIcon className="w-4 h-4 text-muted-foreground pointer-events-none" />
          </BaseHandle>
        )}
      </BaseNodeContent>
      <BaseNodeFooter className="flex items-end">
        <Button size={'xs'}>Run Model</Button>
      </BaseNodeFooter>
    </BaseNode>
  )
}
