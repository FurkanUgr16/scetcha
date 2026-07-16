import type { ProjectExecution } from '../types/project-type'
import { JobStatus } from '#/generated/prisma/enums'

type TextInputExecutorParams = Record<string, unknown>

export const TextInputExecutor: ProjectExecution<
  TextInputExecutorParams
> = async ({ data, context, publish, nodeId }) => {
  await publish({
    nodeId,
    status: JobStatus.PENDING,
  })
  const result = {
    ...context,
    prompt: (data as { prompt: string }).prompt,
  }
  await publish({
    nodeId,
    status: JobStatus.COMPLETED,
  })

  return result
}
