import { Textarea } from '#/components/ui/textarea'
import { useReactFlow, Position, type NodeProps } from '@xyflow/react'
import { memo, useCallback, useEffect } from 'react'
import { Type as TypeIcon } from 'lucide-react'
import {
  BaseNode,
  BaseNodeContent,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
} from '#/components/base-node'
import { BaseHandle } from '#/components/base-handle'
import { useNodeData } from '../image-output/hooks/use-nodedata'

type TextInputNodeData = {
  prompt: string
}

export const TextInputNode = memo(({ id, data }: NodeProps) => {
  const [nodeData, setNodeData] = useNodeData<TextInputNodeData>(id, {
    prompt: '',
    ...(data as Partial<TextInputNodeData>),
  })

  return (
    <BaseNode>
      <BaseNodeHeader>
        <BaseNodeHeaderTitle>Text</BaseNodeHeaderTitle>
      </BaseNodeHeader>
      <BaseNodeContent>
        <Textarea
          value={nodeData.prompt}
          onChange={(e) => setNodeData({ prompt: e.target.value })}
          placeholder="enter any prompt..."
          className="nodrag text-sm resize-none min-h-24"
        />
        <BaseHandle
          type="source"
          position={Position.Right}
          id="source-text"
          className="!w-8 !h-8 !bg-background !border-2 !border-border flex items-center justify-center !-right-6 !top-4  transition-colors hover:!border-primary"
          isValidConnection={(connection) =>
            connection.targetHandle === 'target-text'
          }
        >
          <TypeIcon className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>
      </BaseNodeContent>
    </BaseNode>
  )
})

TextInputNode.displayName = 'TextInputNode'
