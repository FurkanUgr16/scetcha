import { useRealtimeRunsWithTag } from '@trigger.dev/react-hooks'
import { createContext, useContext, type ReactNode } from 'react'

import type { RealtimeRun } from '@trigger.dev/sdk'

import type { executeWorkflow, RunStep } from '#/trigger/run-workflow'
import { workflowTag } from './workflow'

/** One run of this project's workflow, with the output and metadata the task defines. */
type WorkflowRun = RealtimeRun<typeof executeWorkflow>

/**
 * `projectId` is the project this editor is open on — the id a node-level writer
 * needs to save the board and cannot get from a custom node (node types get no
 * props beyond `NodeProps`). It lives here rather than in another provider
 * because this one already wraps the shell and already holds it.
 *
 * The run state rides on the same context for the same reason: it answers the one
 * question the board asks about a run — what is it doing right now — and a single
 * subscription by tag covers every node under here, so a dozen nodes do not open a
 * dozen streams.
 */
type ProjectRunValue = {
  projectId: string
  /** Every run of this project the subscription has seen, in no particular order. */
  runs: WorkflowRun[]
  error: Error | undefined
}

const ProjectRunContext = createContext<ProjectRunValue | undefined>(undefined)

type ProjectRunsProviderProps = {
  projectId: string
  /**
   * A Public Access Token scoped to read this project's tag
   * (`auth.createPublicToken({ scopes: { read: { tags: [workflowTag(id)] } } })`),
   * minted server-side and passed in: minting needs the secret key, which must not
   * reach the browser. Without one nothing subscribes — a tokenless subscription is
   * a 403 on a loop — and the board simply shows the last state it was saved with.
   */
  accessToken?: string
  children: ReactNode
}

export function ProjectRunProvider({
  projectId,
  accessToken,
  children,
}: ProjectRunsProviderProps) {
  // By tag rather than run id, because a run can be started from anywhere on the
  // board and a reload does not know its id — the tag is the one handle that
  // survives the refresh. `payload` is the run's `{ userId, projectId }`, which no
  // component renders.
  const { runs, error } = useRealtimeRunsWithTag<typeof executeWorkflow>(
    workflowTag(projectId),
    { accessToken, enabled: Boolean(accessToken), skipColumns: ['payload'] },
  )

  const value: ProjectRunValue = { projectId, runs, error }

  return (
    <ProjectRunContext.Provider value={value}>
      {children}
    </ProjectRunContext.Provider>
  )
}

export function useRunProject() {
  const context = useContext(ProjectRunContext)
  if (!context)
    throw new Error('useRunProject must use within the ProjectRunProvider')

  return context
}

/**
 * How the latest run sees one node, in the two states a node can show: `running`
 * while its model is working, `failed` if it was the node that stopped the run, and
 * nothing otherwise — a step that is `pending` or already `done` is not interesting
 * enough to repaint a node for.
 *
 * `running` is gated on the run being live, and that gate is the whole point. A run
 * that ended can leave a step marked `running` in the last metadata it published — a
 * worker that was killed, cancelled or out of credit never got to write the step's
 * ending — and without this check that node would spin forever on a board whose run
 * finished minutes ago.
 */
export function useNodeRunStatus(
  nodeId: string,
): 'running' | 'failed' | undefined {
  const { steps, live } = useLatestRunSteps()

  const step = steps?.find((item) => item.id === nodeId)

  if (step?.status === 'failed') return 'failed'

  return live && step?.status === 'running' ? 'running' : undefined
}

/**
 * The most recent run's steps, and whether that run is still working.
 *
 * The newest run wins (`runs` arrives in whatever order the stream replayed it, so
 * this sorts rather than trusting it), and its own `output.steps` beats
 * `metadata.steps`: the output is the finished list and cannot be a state the run
 * has already moved past, while metadata is what the run published as it went —
 * which is the only thing there is to show while it is still running, and the only
 * thing there is for a run that threw (a failed run returns no output).
 *
 * `live` is the run's own state, not the steps': a run that has finished every step
 * is not live and neither is one that failed halfway, so a spinner stops without
 * the steps having to say so.
 */
export function useLatestRunSteps(): {
  steps: RunStep[] | undefined
  live: boolean
} {
  const { runs } = useRunProject()

  const latest = runs.reduce<WorkflowRun | undefined>(
    (newest, run) =>
      !newest || new Date(run.createdAt) > new Date(newest.createdAt)
        ? run
        : newest,
    undefined,
  )

  // `metadata` is `Record<string, DeserializedJson>`, so the published list needs a
  // check rather than a belief: anything else under that key is no steps.
  const published = latest?.metadata?.steps
  const running = Array.isArray(published)
    ? (published as RunStep[])
    : undefined

  return {
    steps: latest?.output?.steps ?? running,
    live: latest?.status === 'QUEUED' || latest?.status === 'EXECUTING',
  }
}
