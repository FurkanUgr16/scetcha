import type { NodeProps } from '@xyflow/react'
import type { NodesType, NodeType } from '../nodeRegistry'
import {
  AlibabaVideoNode,
  BlackForestImageNode,
  BytedanceImageNode,
  BytedanceVideoNode,
  GoogleImageNode,
  GoogleVideoNode,
  GrokImageNode,
  GrokVideoNode,
  OpenaiImageNode,
  KwaivgiVideoNode,
} from '../index'

export const nodeComponents = {
  'image-google': GoogleImageNode,
  'video-google': GoogleVideoNode,
  'image-openai': OpenaiImageNode,
  'image-black-forest-labs': BlackForestImageNode,
  'image-bytedance': BytedanceImageNode,
  'image-grok': GrokImageNode,
  'video-alibaba': AlibabaVideoNode,
  'video-bytedance': BytedanceVideoNode,
  'video-grok': GrokVideoNode,
  'video-kwaivgi': KwaivgiVideoNode,
} as const satisfies Record<NodeType, React.ComponentType<NodeProps<NodesType>>>
