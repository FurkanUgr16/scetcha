import type { ProjectExecution } from '../types/project-type'
import { JobStatus } from '#/generated/prisma/enums'

type ReferenceImageExecutorParams = Record<string, unknown>

export const ReferenceImageExecutor: ProjectExecution<
  ReferenceImageExecutorParams
> = async ({ data, nodeId, context, publish }) => {
  await publish({
    nodeId,
    status: JobStatus.PENDING,
  })
  const result = {
    ...context,
    referenceImageUrl: (data as { imageUrl: string | undefined }).imageUrl,
    nodeId,
  }
  await publish({
    nodeId,
    status: JobStatus.COMPLETED,
  })
  return result
}
