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

import { Position } from '@xyflow/react'

type ImageNodeTemplateProps = {
  children: React.ReactNode
  model: Model
}

export const ImageNodeTemplate = ({
  children,
  model,
}: ImageNodeTemplateProps) => {
  return (
    <BaseNode>
      <BaseNodeHeader>
        <BaseNodeHeaderTitle>
          <div className="flex items-center gap-4">
            <span>{model.modelName}</span>
            <span>{Math.ceil(model.baseConst) * 100} Credits</span>
          </div>
        </BaseNodeHeaderTitle>
      </BaseNodeHeader>
      <BaseNodeContent>
        {children}
        <BaseHandle
          type="source"
          position={Position.Right}
          id={'main'}
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center !-right-6 !top-4  transition-colors hover:!border-primary"
        >
          <ImageIcon className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>

        <BaseHandle
          type="target"
          position={Position.Left}
          id={'main'}
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center !-right-6 !top-4  transition-colors hover:!border-primary"
        >
          <Type className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>
        {model.modelType === 'imageEdit' && (
          <BaseHandle
            type="target"
            position={Position.Left}
            id={'main'}
            className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center !-right-6 !top-8  transition-colors hover:!border-primary"
          >
            <ImageIcon className="w-4 h-4 text-muted-foreground pointer-events-none" />
          </BaseHandle>
        )}
      </BaseNodeContent>
      <BaseNodeFooter>
        <Button size={'xs'}>Run Model</Button>
      </BaseNodeFooter>
    </BaseNode>
  )
}
