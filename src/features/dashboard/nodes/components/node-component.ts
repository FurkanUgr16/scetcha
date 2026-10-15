import type { NodeType } from '../nodeRegistry'
import { ImageNode } from './image-node'

export const nodeComponents = {
  'image-node': ImageNode,
} as const satisfies Partial<Record<NodeType, React.ComponentType>>
