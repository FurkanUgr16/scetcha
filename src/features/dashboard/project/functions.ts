import { createServerFn } from '@tanstack/react-start'
import { auth, tasks } from '@trigger.dev/sdk'
import { authMiddleware } from '#/lib/auth.functions'
import { creditBalance } from '#/lib/polar'
import type { executeWorkflow } from '#/trigger/run-workflow'
import type { NodeInput, NodeType } from '../nodes/nodeRegistry'
import {
  listProjects,
  getProjectsPerPage,
  getProjectById,
  createProject,
  deleteProject,
  updateProjectName,
  updateProject,
} from './data'
import { workflowTag } from './workflow'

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
  .handler(async ({ context, data }) => {
    const project = await getProjectById(context.user.id, data.projectId)

    return project
  })

/**
 * Create an empty project and return the stored row.
 *
 * No input at all: `createProject` fills `name` with the literal the column
 * defaults to and `workflow` with `null`, and the owner comes from the session.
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
 * The canvas as the editor sends it: `projectId` plus the whole graph.
 *
 * The schema lists *exactly* the fields `#/db/schema` persists and nothing else,
 * which makes it a serializer as well as a validator: zod objects drop unknown
 * keys, so parsing is what keeps React Flow's render state (`measured`,
 * `selected`, `dragging`, `Edge.label`) out of the `workflow` jsonb, where it
 * would otherwise come back as board state on the next load.
 *
 * Two fields cannot be written in zod, both because their types are derived from
 * `nodeRegistry` rather than spelled out: `data.type` is the `NodeType` union and
 * `data.inputs` the chosen values of whichever model the node runs. They are
 * shape-checked here and given their domain types, so the handler hands
 * `updateProject` the persisted graph type instead of a widened `string`/`unknown`.
 *
 * `inputs` is a `z.custom` of an all-optional object, which lets anything through —
 * the one place that would let React Flow's render state back in is the node level,
 * so the values themselves are validated where they are read (`modelInputs`), which
 * a run and the editor share.
 *
 * Array length is not bounded — a board is as big as the user builds it, and an
 * oversized body is the host's request-size limit to reject, not this schema's.
 */
const workflowInput = z.object({
  projectId: z.string(),
  workflow: z.object({
    nodes: z.array(
      z.object({
        id: z.string(),
        type: z.string().optional(),
        position: z.object({ x: z.number(), y: z.number() }),
        data: z.object({
          type: z.custom<NodeType>(),
          inputs: z.custom<NodeInput>().optional(),
          output: z.union([z.string(), z.array(z.string())]).optional(),
        }),
        parentId: z.string().optional(),
      }),
    ),
    edges: z.array(
      z.object({
        id: z.string(),
        type: z.string().optional(),
        source: z.string(),
        target: z.string(),
        // `.nullish()`, not `.optional()`: xyflow types both handles
        // `string | null` (`@xyflow/system`'s `EdgeBase`), and an edge that has
        // never been re-connected arrives as `null` — a handle id is only needed
        // when a node has several handles of the same kind.
        sourceHandle: z.string().nullish(),
        targetHandle: z.string().nullish(),
      }),
    ),
  }),
})

/**
 * Save the canvas of a project the caller owns.
 *
 * The whole graph goes in one call and one write (`updateProject`), so a save is
 * all-or-nothing: no version of a failed request leaves the stored board with
 * some nodes applied. `workflow` arrives from the client, which is again why the
 * row is resolved by the owner-scoped `where` rather than trusted from the body —
 * and why a `projectId` matching no row of this user's is thrown instead of
 * ignored: the editor has to hear about it, because its board and the server have
 * just diverged.
 *
 * Returns the stored row in the same shape `getProjectByIdServerFn` returns, so a
 * caller can write it straight into the project cache.
 */
export const updateProjectServerFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(workflowInput)
  .handler(async ({ context, data }) => {
    const project = await updateProject(
      context.user.id,
      data.projectId,
      data.workflow,
    )

    if (!project) {
      throw new Error('Project not found')
    }

    return project
  })

/**
 * A read-only realtime token for one project's runs, for the editor's provider.
 *
 * `projectId` arrives from the URL, so the row is re-read through the owner-scoped
 * `getProjectById` before anything is minted — a run tag is made of nothing but the
 * project id, so without that check any signed-in account could buy itself a token
 * that reads someone else's board. A foreign id gets the same `'Project not found'`
 * every other read gives it, and the route's error boundary handles it the same way.
 *
 * Read scope, that one tag, one hour: enough for an editing session, not a standing
 * credential, and no `write` scope (this token cannot trigger anything — a Trigger
 * Token from `auth.createTriggerPublicToken` is the one that can). The secret key
 * stays on this side of the boundary; the browser only ever sees the token.
 */
export const getWorkflowRunTokenServerFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(
    z.object({
      projectId: z.string(),
    }),
  )
  .handler(async ({ context, data }) => {
    await getProjectById(context.user.id, data.projectId)

    const accessToken = await auth.createPublicToken({
      scopes: { read: { tags: [workflowTag(data.projectId)] } },
      expirationTime: '1h',
    })

    return { accessToken }
  })

/**
 * Start a workflow run for a project the caller owns.
 *
 * Server-side trigger rather than `useTaskTrigger` from the browser: triggering
 * needs a Trigger Token (`auth.createTriggerPublicToken`), and the hour-long read
 * token this editor already mints cannot trigger anything — so the secret key that
 * signs a run stays on this side of the boundary, like every other privileged call
 * here.
 *
 * The row is re-read through the owner-scoped `getProjectById` first, for the same
 * reason the token above is: the run's payload is built from this id, so without
 * the check any signed-in account could queue a run over somebody else's board —
 * and pay for its models with this project's provider keys. `userId` in the payload
 * is the session user, never the body, which is also what the task's own asset
 * presigning reads.
 *
 * An empty board fails here instead of in the worker. `executeWorkflow` throws on a
 * `null` `workflow` too, but a queued run that dies before it publishes any `steps`
 * metadata is invisible to the canvas — the caller would see a run start and no
 * node ever move, whereas this reaches the mutation's `onError` as a toast.
 *
 * The tag is set on this call because the task cannot tag itself (see
 * `workflowTag`): it is the only thing tying the run to the board, and both the
 * realtime subscription and the token that authorizes it read it from there.
 *
 * Returns the run id only — the board learns progress from the by-tag subscription,
 * so the id is here for a caller that needs *this* run (to cancel it, or subscribe
 * to it directly), not for the UI that already works without it.
 */
export const runProjectServerFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(
    z.object({
      projectId: z.string(),
    }),
  )
  .handler(async ({ context, data }) => {
    const project = await getProjectById(context.user.id, data.projectId)

    if (!project.workflow) {
      throw new Error('Project has nothing to run yet')
    }

    // Out of credits, out of run — for the same reason the empty board above is
    // checked here: a queued run that throws before its first node is a spinner on
    // the board, while this is a toast saying the account cannot pay for it. The
    // worker checks it again (it is the only thing standing between a run and a
    // negative balance), this one is for the person who pressed the button.
    if ((await creditBalance(context.user.id)) <= 0) {
      throw new Error('Not enough credits to run this workflow')
    }

    // Type-only import of the task, triggered by id (`tasks.trigger<typeof ...>`):
    // the task instance itself must stay out of this bundle — `src/trigger` is the
    // worker's code, and importing its value here would pull Replicate and the s3
    // client into the app server.
    const handle = await tasks.trigger<typeof executeWorkflow>(
      'execute-workflow',
      {
        userId: context.user.id,
        projectId: data.projectId,
      },
      { tags: [workflowTag(data.projectId)] },
    )

    // The handle calls it `id` (`RunHandle` in `@trigger.dev/core`); `runId` is what
    // every reader of it — `runs.retrieve`, `useRealtimeRun` — calls the same value.
    return { runId: handle.id, publicAccessToken: handle.publicAccessToken }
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
