import { NodeType } from '#/generated/prisma/enums'
import type { ProjectExecution } from '../types/project-type'
import { TextInputExecutor } from '../text-input/executor'
import { ReferenceImageExecutor } from '../reference-image/executor'
import { GoogleImageExecutor } from '../image-output/google/exectutor'
import { OpenAiExecutor } from '../image-output/openai/executor'
import { KlingImageExecutor } from '../image-output/kling/executor'
import { XaiExecutor } from '../image-output/xai/executor'
import { googleVideoExecutor } from '../video-output/google/executor'
import { byteDanceVideoExecutor } from '../video-output/bytedance/executor'
import { klingVideoExecutor } from '../video-output/kling/executor'
import { alibabaVideoExecutor } from '../video-output/alibaba/executor'
import { NonRetriableError } from 'inngest'

export const executors: Record<NodeType, ProjectExecution> = {
  [NodeType.TEXT_INPUT]: TextInputExecutor,
  [NodeType.REFERENCE_IMAGES]: ReferenceImageExecutor,
  [NodeType.GOOGLE_IMAGE_OUTPUT]: GoogleImageExecutor as ProjectExecution,
  [NodeType.OPENAI_IMAGE_OUTPUT]: OpenAiExecutor as ProjectExecution,
  [NodeType.KLING_IMAGE_OUTPUT]: KlingImageExecutor as ProjectExecution,
  [NodeType.XAI_IMAGE_OUTPUT]: XaiExecutor as ProjectExecution,
  [NodeType.GOOGLE_VIDEO_OUTPUT]: googleVideoExecutor as ProjectExecution,
  [NodeType.BYTEDANCE_VIDEO_OUTPUT]: byteDanceVideoExecutor as ProjectExecution,
  [NodeType.KLING_VIDEO_OUTPUT]: klingVideoExecutor as ProjectExecution,
  [NodeType.ALIBABA_VIDEO_OUTPUT]: alibabaVideoExecutor as ProjectExecution,
}

export const getExecutor = (nodeType: NodeType): ProjectExecution => {
  const executor = executors[nodeType]

  if (!executor) {
    throw new NonRetriableError(`No executor found for node type: ${nodeType}`)
  }

  return executor
}
