import { createServerFn } from '@tanstack/react-start'
import { projectFnMiddeware } from '../middleware/project'
import { prisma } from '#/db'
import * as z from 'zod'

// get all project
export const getProject = createServerFn({ method: 'GET' })
  .middleware([projectFnMiddeware])
  .handler(async ({ context }) => {
    const projects = await prisma.project.findMany({
      where: {
        userId: context.user.id,
      },
      orderBy: {
        createdAt: 'desc',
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
    })
    return project
  })

// create project
export const createProject = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .inputValidator(
    z.object({
      name: z.string(),
    }),
  )
  .handler(async ({ context, data }) => {
    const createProject = await prisma.project.create({
      data: {
        name: data.name || 'New Project',
        userId: context.user.id,
      },
    })
    return createProject
  })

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
    const updateProjectName = await prisma.project.update({
      where: {
        userId: context.user.id,
        id: data.id,
      },
      data: {
        name: data.name,
      },
    })
    return updateProjectName
  })
