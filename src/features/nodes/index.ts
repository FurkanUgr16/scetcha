import { NodeType } from '#/generated/prisma/enums'
import type { ProjectExecution } from './types/project-type'
import { TextInputNode } from './text-input/node'
import { TextInputExecutor } from './text-input/executor'
import { ReferenceImageNode } from './reference-image/node'
import { ReferenceImageExecutor } from './reference-image/executor'
import { GoogleImageNode } from './image-output/google/node'
import { GoogleImageExecutor } from './image-output/google/exectutor'
import { NonRetriableError } from 'inngest'

export const nodeComponents = {
  [NodeType.TEXT_INPUT]: TextInputNode,
  [NodeType.REFERENCE_IMAGES]: ReferenceImageNode,
  [NodeType.GOOGLE_IAMGE_OUTPUT]: GoogleImageNode,
}

export const executors: Record<NodeType, ProjectExecution> = {
  [NodeType.TEXT_INPUT]: TextInputExecutor,
  [NodeType.REFERENCE_IMAGES]: ReferenceImageExecutor,
  [NodeType.GOOGLE_IAMGE_OUTPUT]: GoogleImageExecutor,
}

export const getExecutor = (nodeType: NodeType): ProjectExecution => {
  const executor = executors[nodeType]

  if (!executor) {
    throw new NonRetriableError(`No executor found for node type: ${nodeType}`)
  }

  return executor
}
