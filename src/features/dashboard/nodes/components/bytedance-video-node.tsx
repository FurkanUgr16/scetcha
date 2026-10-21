import { memo } from 'react'
import { BaseHandle } from '#/components/base-handle'
import { Position, type NodeProps } from '@xyflow/react'
import { IconBrandTiktok, IconMovie, IconPhotoPlus } from '@tabler/icons-react'

import {
  BaseNode,
  BaseNodeContent,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
} from '#/components/base-node'
import { NodeIcon } from './node-icon'
import { NodeResult } from './node-result'
import { useNodeRunStatus } from '../../project/run-project-provider'
import type { NodesType } from '../nodeRegistry'

export const BytedanceVideoNode = memo(({ id, data }: NodeProps<NodesType>) => {
  const status = useNodeRunStatus(id)

  return (
    <BaseNode status={status}>
      <BaseNodeHeader>
        <BaseNodeHeaderTitle>
          <div className="flex items-start gap-2 text-sm">
            <NodeIcon icon={IconBrandTiktok} running={status === 'running'} />

            <div className="flex flex-col items-start gap-2">
              <span>Bytedance Video</span>
              <span className="text-xs text-muted-foreground">
                Upload Image to reference to AI model
              </span>
            </div>
          </div>
        </BaseNodeHeaderTitle>
      </BaseNodeHeader>
      <BaseNodeContent>
        {/* TODO: add result image state coming from the database */}
        <NodeResult output={data.output} kind="video" />

        <BaseHandle
          type="target"
          position={Position.Left}
          id="target-image"
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -left-6! top-4! transition-colors"
        >
          <IconPhotoPlus className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>
        <BaseHandle
          type="source"
          position={Position.Right}
          id="source-video"
          className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -right-6! top-4! transition-colors `hover:border-primary!"
          isValidConnection={(connection) =>
            connection.targetHandle === 'target-image'
          }
        >
          <IconMovie className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>
      </BaseNodeContent>
    </BaseNode>
  )
})

BytedanceVideoNode.displayName = 'BytedanceVideoNode'
