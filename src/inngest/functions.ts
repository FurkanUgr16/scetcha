import { NonRetriableError } from 'inngest'
import { inngest } from './client'
import { prisma } from '#/db'
import { topologicalSort } from '#/features/dashboard/lib/project-execution'
import { NodeType } from '#/generated/prisma/enums'
import { getExecutor } from '#/features/nodes/lib/executor'
import { projectExecutionChannel } from './channels/project-execution'
import { findAncestorsNodeIds } from '#/features/dashboard/lib/project-execution'
import { resolvedCacheOutput } from '#/features/nodes/lib/cached-output'

export const executeProject = inngest.createFunction(
  {
    id: 'execute-project',
    triggers: [{ event: 'projects/execute.project' }],
    retries: process.env.NODE_ENV === '' ? 3 : 0,
  },
  async ({ event, step }) => {
    const { projectId, nodeId } = event.data
    const inngestEventId = event.id
    const ch = projectExecutionChannel({ projectId })

    if (!projectId || !inngestEventId)
      throw new NonRetriableError('Event ID or Project ID is missing')

    const { sortedNodes, userId } = await step.run(
      'prepare-project',
      async () => {
        const project = await prisma.project.findUniqueOrThrow({
          where: { id: projectId },
          include: { nodes: true, connections: true },
        })

        let sorted = topologicalSort(project.nodes, project.connections)

        if (nodeId) {
          const ancestorsIds = findAncestorsNodeIds(nodeId, project.connections)
          sorted = sorted.filter(
            (n) => ancestorsIds.has(n.id) || n.id === nodeId,
          )
        }

        return { sortedNodes: sorted, userId: project.userId }
      },
    )

    let context: Record<string, unknown> = {}

    for (const node of sortedNodes) {
      const isTargetNode = !nodeId || node.id === nodeId

      if (!isTargetNode) {
        context = {
          ...context,
          ...resolvedCacheOutput(
            node.type as NodeType,
            node.data as Record<string, unknown>,
          ),
        }
        continue
      }

      await step.realtime.publish(`status-pending-${node.id}`, ch.status, {
        nodeId: node.id,
        status: 'PENDING',
      })
      const executor = getExecutor(node.type as NodeType)
      try {
        context = await executor({
          data: node.data as Record<string, unknown>,
          nodeId: node.id,
          context,
          userId,
          step,
          publish: (payload) => inngest.realtime.publish(ch.status, payload),
        })
      } catch (error) {
        await step.realtime.publish('status-failed', ch.status, {
          nodeId: node.id,
          status: 'FAILED',
          error: (error as Error).message,
        })
      }
    }

    return { projectId, result: context }
  },
)
