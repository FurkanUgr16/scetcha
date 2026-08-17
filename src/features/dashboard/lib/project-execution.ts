import toposort from 'toposort'
import { createId } from '@paralleldrive/cuid2'
import { inngest } from '#/inngest/client'
import type { Node, Connection } from '#/generated/prisma/client'

export const topologicalSort = (nodes: Node[], connections: Connection[]) => {
  if (connections.length === 0) return nodes

  const edges: [string, string][] = connections.map((connection) => [
    connection.sourceNodeId,
    connection.targetNodeId,
  ])

  const connectionNodesId = new Set<string>()
  for (const connection of connections) {
    connectionNodesId.add(connection.targetNodeId)
    connectionNodesId.add(connection.sourceNodeId)
  }

  for (const node of nodes) {
    if (!connectionNodesId.has(node.id)) {
      edges.push([node.id, node.id])
    }
  }

  let sortedNodeIds: string[]
  try {
    sortedNodeIds = toposort(edges)

    sortedNodeIds = [...new Set(sortedNodeIds)]
  } catch (error) {
    if (error instanceof Error && error.message.includes('Cyclic')) {
      throw new Error('Workflow contains a cylce')
    }
    throw error
  }

  const nodeMap = new Map(nodes.map((node) => [node.id, node]))
  return sortedNodeIds.map((id) => nodeMap.get(id)!).filter(Boolean)
}

export const sendProjectExecution = async (data: {
  projectId: string
  nodeId?: string
  [key: string]: any
}) => {
  return inngest.send({
    name: 'projects/execute.project',
    data,
    id: createId(),
  })
}
