import type { GetStepTools, Inngest } from 'inngest'

// project execution type
export type ProjectContext = Record<string, unknown>
export type StepTools = GetStepTools<Inngest.Any>

export type ProjectExecutionParams<TData = Record<string, unknown>> = {
  data: TData
  nodeId: string
  context: ProjectContext
  step: StepTools
  userId: string
}

export type ProjectExecution<TData = Record<string, unknown>> = (
  params: ProjectExecutionParams<TData>,
) => Promise<ProjectContext>
