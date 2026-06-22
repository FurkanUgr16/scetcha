import type { ProjectExecution } from '../types/project-type'

type ReferenceImageExecutorParams = Record<string, unknown>

export const ReferenceImageExecutor: ProjectExecution<
  ReferenceImageExecutorParams
> = async ({ data, nodeId, context }) => {
  console.log(' reference image context', context)
  return {
    ...context,
    data,
    nodeId,
  }
}
