import toposort from 'toposort'
import { logger, task } from '@trigger.dev/sdk'

import { getProjectById } from '#/features/dashboard/project/data'
import { interpolateInputs } from '#/features/dashboard/project/workflow'

export const executeWorkflow = task({
  id: 'execute-workflow',
  run: async ({ userId, projectId }: { userId: string; projectId: string }) => {
    const workflow = await getProjectById(userId, projectId)

    if (!workflow.workflow)
      throw new Error(`Project ${projectId} has no setted node`)

    const { edges, nodes } = workflow.workflow

    const byId = new Map(nodes.map((n) => [n.id, n]))
    const connected = new Set(edges.flatMap((e) => [e.source, e.target]))

    const sorted = toposort
      .array(
        nodes.map((n) => n.id),
        edges.map((e) => [e.source, e.target]),
      )
      .filter((id) => connected.has(id))

    logger.log(`Running step: ${workflow.id}`, { steps: sorted.length })

    /**
     * What each node has produced so far, keyed by node id — the read side of a
     * `{{ someNodeId.title }}` placeholder (see `interpolate`). Filled as the walk
     * goes, and `sorted` is topological, so a node only ever sees the outputs of the
     * nodes upstream of it, never a downstream one that has not run yet.
     */
    const outputs: Record<string, unknown> = {}

    // `of`, not `in`: this is an array of ids, and `in` would walk its indices.
    for (const id of sorted) {
      const node = byId.get(id)!

      // Resolved here rather than when the board was saved, so a reference reads this
      // run's data instead of whatever the upstream node last happened to show.
      const inputs = interpolateInputs(node.data.inputs, outputs)

      logger.log(`Running step: ${node.data.type}`, { inputs })

      // TODO: add replicate — run this node with `inputs` and hand what it produced to
      // the nodes downstream of it:
      //
      //   outputs[id] = <urls the run returned, or the storage key it wrote>
    }

    return { steps: sorted.length }
  },
})
