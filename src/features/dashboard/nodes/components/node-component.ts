import type { NodeType } from '../nodeRegistry'

export const nodeComponents = {
   "image-node":,

} as const satisfies Partial<
  Record<NodeType, React.ComponentType>
>
