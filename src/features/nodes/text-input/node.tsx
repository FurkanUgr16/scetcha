import { Textarea } from '#/components/ui/textarea'
import { Position, type NodeProps } from '@xyflow/react'
import { memo } from 'react'
import { Type as TypeIcon } from 'lucide-react'
import {
  BaseNode,
  BaseNodeContent,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
} from '#/components/base-node'
import { BaseHandle } from '#/components/base-handle'
import { useNodeData } from '../image-output/hooks/use-nodedata'
import { Spinner } from '#/components/ui/spinner'
import { CircleCheckBig } from 'lucide-react'
import type { JobStatus } from '#/generated/prisma/enums'

type TextInputNodeData = {
  prompt: string
}

export const TextInputNode = memo(({ id, data }: NodeProps) => {
  const [nodeData, setNodeData] = useNodeData<TextInputNodeData>(id, {
    prompt: '',
    ...(data as Partial<TextInputNodeData>),
  })

  const status = data.generationStatus as JobStatus

  return (
    <BaseNode
      className={`w-100 transition-colors duration-300 ${status === 'COMPLETED' && 'ring-2 ring-green-500'}`}
    >
      <BaseNodeHeader className="space-x-2">
        <BaseNodeHeaderTitle>Text</BaseNodeHeaderTitle>
        {status === 'PENDING' ? (
          <Spinner className="w-8 h-8 text-muted-foreground animate-spin" />
        ) : (
          status === 'COMPLETED' && (
            <CircleCheckBig className="w-8 h-8 text-green-500" />
          )
        )}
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
