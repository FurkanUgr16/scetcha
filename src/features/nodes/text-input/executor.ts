import type { ProjectExecution } from '../types/project-type'

type TextInputExecutorParams = Record<string, unknown>

export const TextInputExecutor: ProjectExecution<
  TextInputExecutorParams
> = async ({ data, context }) => {
  return {
    ...context,
    prompt: (data as { prompt: string }).prompt,
  }
}
