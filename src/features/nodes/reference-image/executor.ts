import type { ProjectExecution } from '../types/project-type'

type ReferenceImageExecutorParams = Record<string, unknown>

export const ReferenceImageExecutor: ProjectExecution<
  ReferenceImageExecutorParams
> = async ({ data, nodeId, context, publish }) => {
  await publish({
    nodeId,
    status: 'PENDING',
  })
  const result = {
    ...context,
    data,
    nodeId,
  }
  await publish({
    nodeId,
    status: 'COMPLETED',
  })
  return result
}
