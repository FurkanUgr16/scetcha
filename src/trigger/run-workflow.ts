import toposort from 'toposort'
import { logger, task } from '@trigger.dev/sdk'

import { getProjectById } from '#/features/dashboard/project/data'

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

    for (const id in sorted) {
      const node = byId.get(id)!

      logger.log(`Running step: ${node.data.type}`)

      // TODO: add replicate
    }

    return { steps: sorted.length }
  },
})
