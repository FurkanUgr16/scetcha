import { memo } from 'react'
import { BaseHandle } from '#/components/base-handle'
import { Position, type NodeProps } from '@xyflow/react'
import { IconAperture, IconPhoto, IconPhotoPlus } from '@tabler/icons-react'

import {
  BaseNode,
  BaseNodeContent,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
  BaseNodeFooter,
} from '#/components/base-node'
import { NodeIcon } from './node-icon'
import { NodeResult } from './node-result'
import { useNodeRunStatus } from '../../project/run-project-provider'
import type { NodesType } from '../nodeRegistry'
import { NodeDownloadButton } from './node-download-button'

export const BlackForestImageNode = memo(
  ({ id, data }: NodeProps<NodesType>) => {
    const status = useNodeRunStatus(id)

    return (
      <BaseNode className="min-w-75" status={status}>
        <BaseNodeHeader>
          <BaseNodeHeaderTitle>
            <div className="flex items-start gap-2 text-sm">
              <NodeIcon icon={IconAperture} running={status === 'running'} />

              <div className="flex flex-col items-start gap-2">
                <span>Flux Image</span>
              </div>
            </div>
          </BaseNodeHeaderTitle>
        </BaseNodeHeader>
        <BaseNodeContent>
          {/* TODO: add result image state coming from the database */}
          <NodeResult output={data.output} />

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
            id="source-image"
            className="w-8! h-8! bg-background! border-2! border-border! flex items-center justify-center -right-6! top-4! transition-colors `hover:border-primary!"
            isValidConnection={(connection) =>
              connection.targetHandle === 'target-image'
            }
          >
            <IconPhoto className="w-4 h-4 text-muted-foreground pointer-events-none" />
          </BaseHandle>
        </BaseNodeContent>
        <BaseNodeFooter className="items-end">
          <NodeDownloadButton output={data.output} />
        </BaseNodeFooter>
      </BaseNode>
    )
  },
)

BlackForestImageNode.displayName = 'BlackForestImageNode'
