import type { ProjectExecution } from '../types/project-type'

type TextInputExecutorParams = Record<string, unknown>

export const TextInputExecutor: ProjectExecution<
  TextInputExecutorParams
> = async ({ data, context, publish, nodeId }) => {
  await publish({
    nodeId,
    status: 'PENDING',
  })
  const result = {
    ...context,
    prompt: (data as { prompt: string }).prompt,
  }
  await publish({
    nodeId,
    status: 'COMPLETED',
  })

  return result
}
