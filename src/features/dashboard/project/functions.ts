import { createServerFn } from '@tanstack/react-start'
import { authMiddleware } from '#/lib/auth.functions'
import {
  listProjects,
  getProjectsPerPage,
  getProjectById,
  createProject,
  deleteProject,
  updateProjectName,
} from './data'

import type { Project } from '#/db/schema'
import { paginationSchema } from './params'
import { z } from 'zod'
/**
 * All projects owned by the signed-in user.
 *
 * `context.user` is guaranteed by `authMiddleware` (it redirects to `/login`
 * when signed out), and the id always comes from the server-side session —
 * never from client input.
 */
export const getProjectsServerFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const projects = await listProjects(context.user.id)

    return projects
  })

export const listProjectPerPageServerFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(paginationSchema)
  .handler(async ({ context, data }) => {
    const project = await getProjectsPerPage({
      userId: context.user.id,

      params: data,
    })

    return project
  })

/**
 * One project by id, for the editor route.
 *
 * `projectId` is the one argument that arrives from the URL, so the handler
 * resolves it through `getProjectById`, whose `where` includes the session
 * owner — a foreign id reads as `'Project not found'`, never as someone else's
 * canvas.
 */
export const getProjectByIdServerFn = createServerFn({
  method: 'GET',
})
  .middleware([authMiddleware])
  .validator(
    z.object({
      projectId: z.string(),
    }),
  )
  .handler(async ({ context, data }): Promise<Project> => {
    const project = await getProjectById(context.user.id, data.projectId)

    return project
  })

/**
 * Create an empty project and return the stored row.
 *
 * No input at all: `createProject` fills `name` with the literal the column
 * defaults to and `data` with `null`, and the owner comes from the session.
 */
export const createProjectServerFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const project = createProject(context.user.id)

    return project
  })

/**
 * Rename a project the caller owns.
 *
 * `name` is the only user-controlled field, and `renameProjectInput` trims it
 * and bounds its length before the handler runs (`sf-input-validation`); the
 * project it applies to is still resolved against `context.user.id`, so the
 * body cannot name someone else's id. `data.projectId` arrives from the client,
 * which is why the row has to be re-read from the `where` clause rather than
 * trusted: no match means the id was wrong or foreign, and that is the one case
 * the client needs to hear about, hence the throw (`sf-error-handling`) — the
 * mutation's `onError` rolls the optimistic row back and toasts.
 */
export const updateProjectNameServerFn = createServerFn({
  method: 'POST',
})
  .middleware([authMiddleware])
  .validator(
    z.object({
      projectId: z.string(),
      name: z.string(),
    }),
  )
  .handler(async ({ context, data }) => {
    const project = await updateProjectName(
      context.user.id,
      data.projectId,
      data.name,
    )

    if (!project) {
      throw new Error('Project not found')
    }

    return project
  })

/**
 * Delete a project the caller owns, returning the row as it was beforehand.
 *
 * Idempotent by construction: `deleteProject` filters by owner, so a second
 * call (double click, retry, another tab) matches no row and returns nothing
 * rather than failing — there is nothing left for the client to remove either.
 */
export const deleteProjectServerFn = createServerFn({
  method: 'POST',
})
  .middleware([authMiddleware])
  .validator(
    z.object({
      projectId: z.string(),
    }),
  )
  .handler(async ({ context, data }) => {
    const project = await deleteProject(context.user.id, data.projectId)

    return project
  })
