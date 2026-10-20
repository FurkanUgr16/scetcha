import { memo } from 'react'
import { BaseHandle } from '#/components/base-handle'
import { Position, type NodeProps } from '@xyflow/react'
import { IconPhoto } from '@tabler/icons-react'

import {
  BaseNode,
  BaseNodeContent,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
} from '#/components/base-node'
import { NodeImageUpload } from './node-image-upload'
import { useNodeData } from '../use-node-data'
import type { NodesType } from '../nodeRegistry'

export const ImageNode = memo(({ id, data }: NodeProps<NodesType>) => {
  const [nodeData, updateNode] = useNodeData(id, data)

  return (
    <BaseNode className="max-w-75">
      <BaseNodeHeader>
        <BaseNodeHeaderTitle>Reference Image</BaseNodeHeaderTitle>
      </BaseNodeHeader>
      <BaseNodeContent>
        {/* The dropzone, or the file once one is uploaded. It stores the object
            key in `data.output` — this node's output to the board is the file. */}
        <NodeImageUpload
          value={nodeData.output}
          onChange={(output) => updateNode({ output })}
        />

        {/* No target handle: this node is a file upload, it has no input edge. */}
        <BaseHandle
          type="source"
          position={Position.Right}
          id="source-image"
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -right-6! top-4! transition-colors hover:border-primary!"
          isValidConnection={(connection) =>
            connection.targetHandle === 'target-image'
          }
        >
          <IconPhoto className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>
      </BaseNodeContent>
    </BaseNode>
  )
})

ImageNode.displayName = 'ImageNode'
