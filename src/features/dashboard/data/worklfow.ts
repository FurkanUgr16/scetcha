import { createServerFn } from '@tanstack/react-start'
import { projectFnMiddeware } from '../middleware/project'
import { prisma } from '#/db'
import * as z from 'zod'
import type { Node, Edge } from '@xyflow/react'
import { NodeType } from '#/generated/prisma/enums'

type NodeData = {
  id: string
  type: NodeType
  position: { x: number; y: number }
  data: Record<string, string | number | boolean | null>
}

type EdgeData = {
  id: string
  source: string
  target: string
  sourceHandle: string | null
  targetHandle: string | null
}

export const getWorkflow = createServerFn({ method: 'GET' })
  .middleware([projectFnMiddeware])
  .inputValidator(z.object({ projectId: z.string() }))
  .handler(async ({ context, data }) => {
    const project = await prisma.project.findUniqueOrThrow({
      where: {
        id: data.projectId,
        userId: context.user.id,
      },
      include: { nodes: true, connections: true },
    })
    const nodes: NodeData[] = project.nodes.map((node) => ({
      id: node.id,
      type: node.type,
      position: node.position as { x: number; y: number },
      data:
        (node.data as Record<string, string | number | boolean | null>) || {},
    }))
    const edges: EdgeData[] = project.connections.map((connection) => ({
      id: connection.id,
      source: connection.sourceNodeId,
      target: connection.targetNodeId,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
    }))
    return { nodes, edges }
  })
