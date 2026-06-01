import { NodeType } from "#/generated/prisma/enums"
import { TextInputNode } from "./text-input/node"


export const nodeTypes = {
  [NodeType.TEXT_INPUT]: TextInputNode,
}
