import { createServerFn } from '@tanstack/react-start'
import { projectFnMiddeware } from '../middleware/project'
import { prisma } from '#/db'
import * as z from 'zod'
import { NodeType } from '#/generated/prisma/enums'
import { sendProjectExecution } from '../lib/project-execution'
import { searchSchema } from '../lib/params'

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
  .validator(searchSchema)
  .middleware([projectFnMiddeware])
  .handler(async ({ context, data }) => {
    const { page, pageSize, search } = data
    const [projects, totalProjects] = await Promise.all([
      prisma.project.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        where: {
          userId: context.user.id,
          name: { contains: search, mode: 'insensitive' },
        },
        orderBy: {
          updatedAt: 'desc',
        },
      }),
      prisma.project.count({
        where: {
          userId: context.user.id,
          name: { contains: search, mode: 'insensitive' },
        },
      }),
    ])
    const totalPages = Math.ceil(totalProjects / pageSize)
    const hasNextPage = page < totalPages
    const hasPreviousPage = page > 1
    return {
      projects,
      page,
      pageSize,
      totalProjects,
      totalPages,
      hasNextPage,
      hasPreviousPage,
    }
  })

// get project by id
export const getProjectById = createServerFn({ method: 'GET' })
  .middleware([projectFnMiddeware])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ context, data }) => {
    const project = await prisma.project.findUniqueOrThrow({
      where: {
        userId: context.user.id,
        id: data.id,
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

    return {
      project,
      nodes,
      edges,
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
      },
    })
    return { id: project.id }
  })

// update project name
export const updateProjectName = createServerFn({
  method: 'POST',
})
  .middleware([projectFnMiddeware])
  .validator(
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

//update node
export const updateProject = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .validator(
    z.object({
      id: z.string(),
      nodes: z.array(
        z.object({
          id: z.string(),
          type: z.nativeEnum(NodeType),
          position: z.object({ x: z.number(), y: z.number() }),
          data: z.record(z.string(), z.any()).optional(),
        }),
      ),
      edges: z.array(
        z.object({
          source: z.string(),
          target: z.string(),
          sourceHandle: z.string().nullish(),
          targetHandle: z.string().nullish(),
        }),
      ),
    }),
  )
  .handler(async ({ context, data }) => {
    const { id, edges, nodes } = data

    const project = await prisma.project.findUniqueOrThrow({
      where: { id, userId: context.user.id },
      select: { id: true },
    })
    return await prisma.$transaction(async (tx) => {
      await tx.node.deleteMany({
        where: { projectId: id },
      })

      if (nodes.length > 0) {
        await tx.node.createMany({
          data: nodes.map((node) => ({
            id: node.id,
            projectId: id,
            name: node.type || 'unknown',
            type: node.type,
            position: node.position,
            data: node.data || {},
          })),
        })
      }

      if (edges.length > 0) {
        await tx.connection.createMany({
          data: edges.map((edge) => ({
            projectId: id,
            sourceNodeId: edge.source,
            targetNodeId: edge.target,
            sourceHandle: edge.sourceHandle || 'main',
            targetHandle: edge.targetHandle || 'main',
          })),
        })
      }

      await tx.project.update({
        where: { id },
        data: {
          updatedAt: new Date(),
        },
      })
      return project
    })
  })

// delete project
export const deleteProject = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .validator(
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

// execute project
export const executeProject = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .validator(
    z.object({
      id: z.string(),
      nodeId: z.string().optional(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { customer } = context

    const project = await prisma.project.findUniqueOrThrow({
      where: {
        userId: context.user.id,
        id: data.id,
      },
    })

    if (
      !customer.activeSubscriptions ||
      customer.activeSubscriptions.length === 0
    ) {
      throw new Error(
        'You need to have an active subscription to execute workflows.',
      )
    }

    await sendProjectExecution({
      projectId: project.id,
      ...(data.nodeId && { nodeId: data.nodeId }),
    })

    return project
  })
