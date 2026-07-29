import { NodeType } from '#/generated/prisma/enums'
import { TextInputNode } from './text-input/node'
import { ReferenceImageNode } from './reference-image/node'
import { GoogleImageNode } from './image-output/google/node'
import { OpenAiImageNode } from './image-output/openai/node'
import { KlingImageNode } from './image-output/kling/node'
import { XaiImageNode } from './image-output/xai/node'
import { GoogleVideoNode } from './video-output/google/node'
import { BytedanceVideoNode } from './video-output/bytedance/node'
import { KlingVideoNode } from './video-output/kling/node'
import { AlibabaVideoNode } from './video-output/alibaba/node'

export const nodeComponents = {
  [NodeType.TEXT_INPUT]: TextInputNode,
  [NodeType.REFERENCE_IMAGES]: ReferenceImageNode,
  [NodeType.GOOGLE_IMAGE_OUTPUT]: GoogleImageNode,
  [NodeType.OPENAI_IMAGE_OUTPUT]: OpenAiImageNode,
  [NodeType.KLING_IMAGE_OUTPUT]: KlingImageNode,
  [NodeType.XAI_IMAGE_OUTPUT]: XaiImageNode,
  [NodeType.GOOGLE_VIDEO_OUTPUT]: GoogleVideoNode,
  [NodeType.BYTEDANCE_VIDEO_OUTPUT]: BytedanceVideoNode,
  [NodeType.KLING_VIDEO_OUTPUT]: KlingVideoNode,
  [NodeType.ALIBABA_VIDEO_OUTPUT]: AlibabaVideoNode,
}
