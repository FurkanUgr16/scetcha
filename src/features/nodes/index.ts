import { NodeType } from '#/generated/prisma/enums'
import { TextInputNode } from './text-input/node'
import { ReferenceImageNode } from './reference-image/node'
import { GoogleImageNode } from './image-output/google/node'

export const nodeComponents = {
  [NodeType.TEXT_INPUT]: TextInputNode,
  [NodeType.REFERENCE_IMAGES]: ReferenceImageNode,
  [NodeType.GOOGLE_IAMGE_OUTPUT]: GoogleImageNode,
}
