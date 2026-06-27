import { NonRetriableError } from 'inngest'
import { inngest } from './client'
import { prisma } from '#/db'
import { topologicalSort } from '#/features/dashboard/lib/project-execution'
import { NodeType } from '#/generated/prisma/enums'
import { getExecutor } from '#/features/nodes/lib/executor'

export const executeProject = inngest.createFunction(
  {
    id: 'execute-project',
    triggers: [{ event: 'projects/execute.project' }],
  },
  async ({ event, step }) => {
    const { projectId } = event.data
    const inngestEventId = event.id

    if (!projectId || !inngestEventId)
      throw new NonRetriableError('Event ID or Project ID is missing')

    const sortedNodes = await step.run('prepare-project', async () => {
      const project = await prisma.project.findUniqueOrThrow({
        where: { id: projectId },
        include: { nodes: true, connections: true },
      })
      return topologicalSort(project.nodes, project.connections)
    })

    const userId = await step.run('find-user', async () => {
      const project = await prisma.project.findUniqueOrThrow({
        where: { id: projectId },
      })
      return project.userId
    })

    let context: Record<string, unknown> = {}

    for (const node of sortedNodes) {
      const executor = getExecutor(node.type as NodeType)
      context = await executor({
        data: node.data as Record<string, unknown>,
        nodeId: node.id,
        context,
        userId,
        step,
      })
    }

    await step.run('save-result', async () => {
      await prisma.job.update({
        where: { inngestEventId, projectId },
        data: {
          status: 'COMPLETED',
          updatedAt: new Date(),
          outputs: context,
        },
      })
    })

    return { projectId, result: context }
  },
)
