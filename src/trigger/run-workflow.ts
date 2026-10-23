import toposort from 'toposort'
import { metadata, task } from '@trigger.dev/sdk'
import { getUserAssetUrl } from '#/db/s3-client'
import { replicate } from '#/features/dashboard/models/replicate'
import { captureReplicateGeneration } from '#/trigger/posthog-ai'
import { logWorkflowLifecycle } from '#/trigger/posthog-logs'

import {
  getProjectById,
  updateProject,
} from '#/features/dashboard/project/data'
import {
  interpolateInputs,
  mediaList,
  resolveAdditionalInput,
} from '#/features/dashboard/project/workflow'
import { runNode } from '#/features/dashboard/nodes/nodeExecutor'
import {
  nodeCredits,
  planNodeCredits,
} from '#/features/dashboard/nodes/nodeCost'
import { creditBalance, ingestCredits } from '#/lib/polar'

/**
 * One node this run is about to execute, and how far it has got.
 *
 * Published as the run's `steps` metadata, so a canvas subscribed to the run
 * (`runs.subscribeToRun` / `useRealtimeRun`) can paint a node it has not heard the
 * end of. `pending` is a node further down the topological order, `failed` is the
 * one that stopped the run — nothing after it is ever marked.
 */
export type RunStep = {
  id: string
  status: 'pending' | 'running' | 'done' | 'failed'
  /** Why it failed, for a node the run reported rather than died on. */
  error?: string
}

/**
 * References as urls a model can fetch.
 *
 * A stored key gets a presigned GET — the `assets` bucket is private and Replicate
 * downloads whatever it is handed — and anything that already looks like a url is
 * left alone, which is what lets one node's output feed the next without a storage
 * round trip. Those urls expire after an hour, which is enough for the next step.
 */
async function toMediaUrls(
  userId: string,
  refs: string | string[] | undefined,
) {
  return Promise.all(
    mediaList(refs).map((ref) =>
      ref.startsWith('http') ? ref : getUserAssetUrl(userId, ref),
    ),
  )
}

export const executeWorkflow = task({
  id: 'execute-workflow',
  run: async (
    { userId, projectId }: { userId: string; projectId: string },
    { ctx },
  ) => {
    const workflow = await getProjectById(userId, projectId)

    const graph = workflow.workflow

    if (!graph) throw new Error(`Project ${projectId} has no setted node`)

    const { edges, nodes } = graph

    if (!nodes.length)
      throw new Error(`Project ${projectId} has no nodes to run`)

    const byId = new Map(nodes.map((n) => [n.id, n]))

    // Every node runs, edges or not: a board of one unconnected node is the
    // simplest workflow there is, and a node dropped here meant a run that
    // completed without ever calling Replicate.
    const sorted = toposort.array(
      nodes.map((n) => n.id),
      edges.map((e) => [e.source, e.target]),
    )

    /**
     * The run's live state, published whole on every change rather than per-field:
     * one key the canvas reads, in run order, so it can show the queue as well as
     * the current node.
     *
     * `set` is synchronous and flushed in the background, so the list goes out as a
     * fresh copy each time — handing the SDK back the same array it already holds,
     * whose contents have quietly changed, is a change it cannot see.
     */
    const steps: RunStep[] = sorted.map((id) => ({ id, status: 'pending' }))

    /** A publishable state: the list as it is right now, never the working array. */
    const snapshot = () => steps.map((step) => ({ ...step }))

    const setStatus = (
      id: string,
      status: RunStep['status'],
      error?: string,
    ) => {
      const step = steps.find((item) => item.id === id)
      if (!step) return
      step.status = status
      if (error) step.error = error
      metadata.set('steps', snapshot())
    }

    metadata.set('steps', snapshot())

    /**
     * The run's budget, spent node by node.
     *
     * Read once, here, before anything is generated: a user with nothing left gets a
     * run that fails immediately rather than a board that fails one Replicate call
     * at a time. What is left afterwards is not re-read from Polar either — the
     * balance is moved by this run's own ingests, so the running remainder is the
     * only number that knows about the nodes this run already charged.
     */
    const balance = Math.max(0, await creditBalance(userId))

    if (balance <= 0) {
      throw new Error(`No credits left to run project ${projectId}`)
    }

    /**
     * Which nodes the balance covers, decided before the first generation.
     *
     * Pricing reads the node's stored options only — a price depends on the model,
     * its resolution, its duration, never on what an upstream node produced (the
     * placeholders in a prompt resolve to text) — so the whole plan is known up
     * front and a node the user cannot afford never starts.
     */
    const planned = new Map(
      planNodeCredits({
        sorted,
        edges,
        balance,
        costOf: (id) => nodeCredits(byId.get(id)!.data.inputs),
      }).map((node) => [node.id, node]),
    )

    /**
     * What each node has produced so far, keyed by node id — the read side of a
     * `{{ someNodeId.title }}` placeholder (see `interpolate`). Filled as the walk
     * goes, and `sorted` is topological, so a node only ever sees the outputs of the
     * nodes upstream of it, never a downstream one that has not run yet.
     */
    const outputs: Record<string, unknown> = {}

    await logWorkflowLifecycle('workflow_run_started', {
      workflow_node_count: sorted.length,
    })

    // `of`, not `in`: this is an array of ids, and `in` would walk its indices.
    for (const id of sorted) {
      const node = byId.get(id)!
      const plan = planned.get(id)!

      // Unaffordable, unpriceable, or fed by a node that never ran: report it against
      // this node and carry on. A board with four finished nodes and one that could
      // not be paid for is worth more than a run that stopped at the fourth, and the
      // nodes on the branches that were affordable are unaffected by it.
      if (plan.error) {
        setStatus(id, 'failed', plan.error)
        continue
      }

      // Resolved here rather than when the board was saved, so a reference reads this
      // run's data instead of whatever the upstream node last happened to show.
      const inputs = interpolateInputs(node.data.inputs, outputs)

      // Flushed, not just set: the next write happens once this node's model has
      // answered, which can be minutes, and a background flush of a state the run has
      // already moved past is the difference between a spinner and a frozen board.
      setStatus(id, 'running')
      await metadata.flush()

      try {
        // Inside the try rather than before it: a node with no model is a step that
        // failed, not one the canvas keeps waiting on.
        if (!inputs.modelId) throw new Error(`Node ${id} has no model set`)

        const media = await toMediaUrls(
          userId,
          resolveAdditionalInput(inputs, id, nodes, edges),
        )

        const generationStartedAt = Date.now()
        const produced = await runNode({
          modelId: inputs.modelId,
          inputs: {
            ...inputs,
            additionalInput: media.length ? media : undefined,
          },
          replicate,
        })

        await captureReplicateGeneration({
          userId,
          workflowRunId: ctx.run.id,
          modelId: inputs.modelId,
          outputCount: produced.length,
          latencyMilliseconds: Date.now() - generationStartedAt,
        })

        // The generation exists, so it gets charged before anything else is written.
        // Ingestion *is* the deduction — Polar credits the meter and deducts this
        // event from it, there is no balance of our own to move — and `external_id`
        // inside the key is Polar's own dedup: a retry of this run replays the node
        // and the second ingest of the same key is skipped, so a node is charged once
        // however many attempts it takes. A failed ingest throws, which is the point:
        // usage that never landed is a generation the app paid Replicate for and never
        // billed.
        await ingestCredits({
          externalCustomerId: userId,
          credits: plan.cost,
          idempotencyKey: `${ctx.run.id}:${id}`,
          metadata: { projectId, nodeId: id, model: inputs.modelId },
        })

        // A video node hands on one url, an image node the list it came back with
        // (`nodeRegistry`'s output arity), and both go straight back to the board:
        // written per node rather than once at the end, so a board shows what has run
        // while the rest is still generating and keeps it if a later node fails.
        node.data.output = node.data.type.startsWith('video')
          ? produced[0]
          : produced
        outputs[id] = produced

        await updateProject(userId, projectId, graph)

        setStatus(id, 'done')
      } catch (error) {
        // The run stops here — a model that failed is the board's problem, not the
        // budget's, and nothing after this node can run without its output. A thrown
        // run returns no output, so this state is flushed rather than set, and is the
        // only way the canvas learns which node broke.
        setStatus(
          id,
          'failed',
          error instanceof Error ? error.message : String(error),
        )
        await metadata.flush()
        await logWorkflowLifecycle('workflow_run_failed', {
          workflow_node_count: sorted.length,
        })

        throw error
      }
    }

    // The last state of a run that finished is worth more than a count: a subscriber
    // that missed the updates still gets the finished board from the run's output.
    await logWorkflowLifecycle('workflow_run_completed', {
      workflow_node_count: sorted.length,
      workflow_output_count: Object.keys(outputs).length,
      workflow_failed_node_count: steps.filter((step) => step.status === 'failed')
        .length,
    })

    return { steps, outputs }
  },
})
