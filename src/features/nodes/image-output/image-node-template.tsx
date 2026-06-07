import React, { memo, useCallback } from 'react'

import { BaseHandle } from '#/components/base-handle'
import {
  BaseNode,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
  BaseNodeContent,
} from '#/components/base-node'

import { Position, useReactFlow, type NodeProps } from '@xyflow/react'

type ImageNodeTemplateProps = {
  children: React.ReactNode
}

export const ImageNodeTemplate = memo(
  ({ children }: ImageNodeTemplateProps) => {
    return <div>ImageNodeTemplate</div>
  },
)

ImageNodeTemplate.displayName = 'ImageNodeTemplate'
