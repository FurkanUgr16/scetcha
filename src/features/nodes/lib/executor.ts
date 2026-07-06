import { NodeType } from '#/generated/prisma/enums'
import type { ProjectExecution } from '../types/project-type'
import { TextInputExecutor } from '../text-input/executor'
import { ReferenceImageExecutor } from '../reference-image/executor'
import { GoogleImageExecutor } from '../image-output/google/exectutor'
import { OpenAiExecutor } from '../image-output/openai/executor'
import { NonRetriableError } from 'inngest'

export const executors: Record<NodeType, ProjectExecution> = {
  [NodeType.TEXT_INPUT]: TextInputExecutor,
  [NodeType.REFERENCE_IMAGES]: ReferenceImageExecutor,
  [NodeType.GOOGLE_IMAGE_OUTPUT]: GoogleImageExecutor as ProjectExecution,
  [NodeType.OPENAI_IMAGE_OUTPUT]: OpenAiExecutor as ProjectExecution,
}

export const getExecutor = (nodeType: NodeType): ProjectExecution => {
  const executor = executors[nodeType]

  if (!executor) {
    throw new NonRetriableError(`No executor found for node type: ${nodeType}`)
  }

  return executor
}
