import type { GetStepTools, Inngest } from 'inngest'
import type { NodeStatusPayload } from '#/inngest/channels/project-execution'

// project execution type
export type ProjectContext = Record<string, unknown>
export type StepTools = GetStepTools<Inngest.Any>

export type ProjectExecutionParams<TData = Record<string, unknown>> = {
  data: TData
  nodeId: string
  context: ProjectContext
  step: StepTools
  userId: string
  publish: (payload: NodeStatusPayload) => Promise<void>
}

export type ProjectExecution<TData = Record<string, unknown>> = (
  params: ProjectExecutionParams<TData>,
) => Promise<ProjectContext>
