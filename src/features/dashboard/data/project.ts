import { createServerFn } from '@tanstack/react-start'
import { projectFnMiddeware } from '../middleware/project'
import { prisma } from '#/db'
import * as z from 'zod'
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


// get all project
export const getProject = createServerFn({ method: 'GET' })
  .middleware([projectFnMiddeware])
  .handler(async ({ context }) => {
    const projects = await prisma.project.findMany({
      where: {
        userId: context.user.id,
      },
      orderBy: {
        createdAt: 'asc',
      },
    })
    return projects
  })

// get project by id
export const getProjectById = createServerFn({ method: 'GET' })
  .middleware([projectFnMiddeware])
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ context, data }) => {
    const project = await prisma.project.findUniqueOrThrow({
      where: {
        userId: context.user.id,
        id: data.id,
      },
      include: { nodes: true, connections: true }
    })

    const nodes: NodeData[] = project.nodes.map((node) => ({
      id: node.id,
      type: node.type,
      position: node.position as { x: number, y: number },
      data: (node.data as Record<string, string | number | boolean | null>) || {}
    }))

    const edges: EdgeData[] = project.connections.map((connection) => ({
      id: connection.id,
      source: connection.sourceNodeId,
      target: connection.targetNodeId,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle
    }))

    return {
      project,
      nodes,
      edges
    }
  })

// create project
export const createProject = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .handler(async ({ context }) => {
    const project = await prisma.project.create({
      data: {
        name: 'New Project',
        userId: context.user.id,
        nodes: {
          create: {
            name: NodeType.TEXT_INPUT,
            type: NodeType.TEXT_INPUT,
            position: { x: 0, y: 0 },
            data: {}
          }
        }
      },
    })
    return { id: project.id }
  })

// update project name
export const updateProjectName = createServerFn({
  method: 'POST',
})
  .middleware([projectFnMiddeware])
  .inputValidator(
    z.object({
      id: z.string(),
      name: z.string().min(1, 'Project name can not be null'),
    }),
  )
  .handler(async ({ context, data }) => {
    await prisma.project.update({
      where: {
        userId: context.user.id,
        id: data.id,
      },
      data: {
        name: data.name,
      },
    })
  })

// delete project
export const deleteProject = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .inputValidator(
    z.object({
      id: z.string(),
    }),
  )
  .handler(async ({ context, data }) => {
    await prisma.project.delete({
      where: {
        userId: context.user.id,
        id: data.id,
      },
    })
  })
