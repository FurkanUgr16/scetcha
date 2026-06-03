import { NodeType } from '#/generated/prisma/enums'
import { TextInputNode } from './text-input/node'
import { ReferenceImageNode } from './reference-image/node'

export const nodeTypes = {
  [NodeType.TEXT_INPUT]: TextInputNode,
  [NodeType.REFERENCE_IMAGES]: ReferenceImageNode,
}
