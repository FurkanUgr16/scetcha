import {
  IconAperture,
  IconBrandAlipay,
  IconBrandGoogle,
  IconBrandOpenai,
  IconBrandTiktok,
  IconBrandX,
  IconMovie,
  IconPhotoPlus,
  type TablerIcon,
} from '@tabler/icons-react'

import type { Node } from '@xyflow/react'

import {
  DEFAULT_IMAGE_MODEL_PER_PROVIDER,
  DEFAULT_VIDEO_MODEL_PER_PROVIDER,
  defaults,
} from '../models/index'
import type {
  SupportedModelId,
  SupportedModelInput,
  Provider,
} from '../models/index'

type ModelType = `${OutputType}-${Provider}`
type ToolNodes = {
  imageNode: 'image-node'
}
type OutputType = 'image' | 'video'
export type NodeCategory = OutputType | ToolNodes[keyof ToolNodes]

type NodeOutput = string | string[]

type NodeDefinition = {
  type: ModelType | ToolNodes[keyof ToolNodes]
  modelId?: SupportedModelId
  modelName: string

  input?: SupportedModelInput[]
  icon: TablerIcon
  output?: NodeOutput[]
}

// A node is one (output, provider) pair; `modelId` is the model it starts with and
// `input` its option set. The full list a node offers is derived from `type`:
// filteredModelByProvider(type's provider) filtered by type's output.

// output arity: an image node can return several urls, a video node returns one.
export const nodeRegistry = {
  image: [
    {
      ...defaults(DEFAULT_IMAGE_MODEL_PER_PROVIDER.google),
      type: 'image-google',
      modelName: 'Google Image Models',
      icon: IconBrandGoogle,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_IMAGE_MODEL_PER_PROVIDER.openai),
      type: 'image-openai',
      modelName: 'OpenAI Image Models',
      icon: IconBrandOpenai,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_IMAGE_MODEL_PER_PROVIDER['black-forest-labs']),
      type: 'image-black-forest-labs',
      modelName: 'Flux Image Models',
      icon: IconAperture,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_IMAGE_MODEL_PER_PROVIDER.bytedance),
      type: 'image-bytedance',
      modelName: 'Bytedance Image Models',
      icon: IconBrandTiktok,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_IMAGE_MODEL_PER_PROVIDER.grok),
      type: 'image-grok',
      modelName: 'xAI Image Models',
      icon: IconBrandX,
      input: [],
      output: [],
    },
  ],
  video: [
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.google),
      type: 'video-google',
      modelName: 'Google Video Models',
      icon: IconBrandGoogle,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.alibaba),
      type: 'video-alibaba',
      modelName: 'Alibaba Video Models',
      icon: IconBrandAlipay,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.kwaivgi),
      type: 'video-kwaivgi',
      modelName: 'Kwaivgi Video Models',
      icon: IconMovie,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.grok),
      type: 'video-grok',
      modelName: 'xAI Video Models',
      icon: IconBrandX,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.bytedance),
      type: 'video-bytedance',
      modelName: 'Bytedance Video Models',
      icon: IconBrandTiktok,
      input: [],
      output: [],
    },
  ],
  'image-node': [
    { icon: IconPhotoPlus, type: 'image-node', modelName: 'Image Node' },
  ],
} as const satisfies Record<NodeCategory, NodeDefinition[]>

export type NodeType = (typeof nodeRegistry)[NodeCategory][number]['type']

export type NodeData = {
  type: NodeType
  inputs?: SupportedModelInput[]
  /**
   * What the node hands to the board: the urls a run produced, or — for a tool
   * node like the Image Node, which runs nothing — the Neon Object Storage key of
   * the file it holds. A key and not a URL: the bucket is private and a presigned
   * GET expires, so the URL is re-resolved per read (`useObjectAssets`).
   */
  output?: NodeOutput
}

export type NodeDef = {
  [K in NodeType]: Extract<
    (typeof nodeRegistry)[NodeCategory][number],
    { type: K }
  >
}[NodeType]

export type NodesType = Node<NodeData>
