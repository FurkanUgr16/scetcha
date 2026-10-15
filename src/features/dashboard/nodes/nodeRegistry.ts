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
type ToolNodes = 'image-node'
type OutputType = 'image' | 'video'
type NodeCategory = OutputType | 'image-node'

type NodeOutput = string | string[]

type NodeDefinition = {
  type: ModelType | ToolNodes
  modelId?: SupportedModelId
  description?: string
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
      description: 'Nano Banana family',
      icon: IconBrandGoogle,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_IMAGE_MODEL_PER_PROVIDER.openai),
      type: 'image-openai',
      description: 'GPT Image family',
      icon: IconBrandOpenai,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_IMAGE_MODEL_PER_PROVIDER['black-forest-labs']),
      type: 'image-black-forest-labs',
      description: 'FLUX family',
      icon: IconAperture,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_IMAGE_MODEL_PER_PROVIDER.bytedance),
      type: 'image-bytedance',
      description: 'Seedream family',
      icon: IconBrandTiktok,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_IMAGE_MODEL_PER_PROVIDER.grok),
      type: 'image-grok',
      description: 'Grok Imagine image family',
      icon: IconBrandX,
      input: [],
      output: [],
    },
  ],
  video: [
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.google),
      type: 'video-google',
      description: 'Veo / Gemini Omni family',
      icon: IconBrandGoogle,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.alibaba),
      type: 'video-alibaba',
      description: 'Wan family',
      icon: IconBrandAlipay,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.kwaivgi),
      type: 'video-kwaivgi',
      description: 'Kling family',
      icon: IconMovie,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.grok),
      type: 'video-grok',
      description: 'Grok Imagine video family',
      icon: IconBrandX,
      input: [],
      output: [],
    },
    {
      ...defaults(DEFAULT_VIDEO_MODEL_PER_PROVIDER.bytedance),
      type: 'video-bytedance',
      description: 'Seedance family',
      icon: IconBrandTiktok,
      input: [],
      output: [],
    },
  ],
  'image-node': [{ icon: IconPhotoPlus, type: 'image-node' }],
} as const satisfies Record<NodeCategory, NodeDefinition[]>

export type NodeType = (typeof nodeRegistry)[NodeCategory][number]['type']

export type NodeData = {
  type: NodeType
  inputs?: SupportedModelInput[]
  outputType?: OutputType
  output?: NodeOutput
}

export type NodesType = Node<NodeData>
