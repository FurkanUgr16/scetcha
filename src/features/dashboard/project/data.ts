import { db } from '#/db'
import { projects, type Project } from '#/db/schema'
import { and, eq, desc, ilike, count } from 'drizzle-orm'
import { type PaginationParams } from './params'

/**
 * Every single-row read/write below destructures out of an
 * `Array<Project | undefined>` rather than straight out of the drizzle result.
 * Drizzle types `select()`/`.returning()` as arrays that always have a row, but
 * both resolve to `[]` when the `where` matched nothing — a deleted or foreign
 * project — and that is the case every caller here has to handle. Widening the
 * row type once keeps `[]` reachable without a cast.
 */

/**
 * Projects owned by `userId`, newest first.
 *
 * Returns an empty array when the user has no projects — `select()` always
 * resolves to an array, so callers should not expect a throw.
 */
export async function listProjects(userId: string): Promise<Array<Project>> {
  const list = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.createdAt))

  return list
}

type GetProjectsPerPageProp = {
  userId: string
  params: PaginationParams
}

/**
 * `search` as a `LIKE` *contains* pattern.
 *
 * Two things the raw term is not safe as:
 *
 * - unpadded: `ilike(name, 'foo')` is an equality test with case folded, not a
 *   substring search, so the search box looked broken for anything but a full
 *   project name. `%` on both sides is what makes it "contains".
 * - unescaped: `%` and `_` are LIKE metacharacters, so a name that actually
 *   contains them (`20% done`, `side_project`) has to escape them (and the
 *   escape character itself) or the pattern means something else. The value
 *   reaches Postgres as a parameter, so the backslashes are LIKE escapes only.
 */

export async function getProjectsPerPage({
  params,
  userId,
}: GetProjectsPerPageProp) {
  const { page, pageSize, search } = params

  // Whitespace-only is "no search", not "match names containing a space".

  const where = and(
    eq(projects.userId, userId),
    search ? ilike(projects.name, `${search}`) : undefined,
  )

  const [items, [{ totalProjects }]] = await Promise.all([
    db
      .select()
      .from(projects)
      .where(where)
      .orderBy(desc(projects.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),

    db.select({ totalProjects: count() }).from(projects).where(where),
  ])

  // Floor of 1: an empty result set still has the page it is showing, so
  // `page === totalPages` disables "next" instead of offering a page 0.
  const totalPages = Math.max(1, Math.ceil(totalProjects / pageSize))
  const hasNextPage = page < totalPages
  const hasPrevPage = page > 1

  return {
    projects: items,
    page,
    pageSize,
    totalProjects,
    totalPages,
    hasNextPage,
    hasPrevPage,
  }
}

/**
 * A single project owned by `userId`, or a thrown `'Project not found'`.
 *
 * Every writer here takes `(userId, …)` in the same order — the owner first —
 * because the owner is the one argument that must never come from client input,
 * and because it makes swapping two `string` arguments by accident visible at
 * the call site.
 *
 * The owner is part of the `where`, not an extra lookup: `projectId` is the one
 * project id that arrives from client input (the URL), so filtering by
 * `userId` too is what stops one account from reading another's project by
 * guessing an id. A foreign id and a missing id both resolve to the same
 * failure deliberately — the data layer does not leak which project ids exist.
 *
 * `.limit(1)` keeps the wire payload to one row.
 */
export async function getProjectById(userId: string, projectId: string) {
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1)

  if (!project) throw new Error('Project not found')

  return project
}

/**
 * Insert an *empty* project for `userId` and return the stored row.
 *
 * Written against the `project` table in `#/db/schema`, column by column:
 *
 * | column                        | on insert                                                    |
 * | ----------------------------- | ------------------------------------------------------------ |
 * | `userId`                      | always the session user — never caller-supplied                |
 * | `name` (`text('project')`)    | `'New Project'` unless a name is passed, the same literal the |
 * |                               | column carries as `.default('New Project')`                    |
 * | `workflow` (`jsonb('workflow')`)| always `null`                                                  |
 * | `id` / `createdAt`/`updatedAt`| left out, so `defaultRandom` / `defaultNow` run                |
 *
 * `workflow` is deliberately written as `null` rather than omitted or seeded with
 * `{}`: it is a nullable `WorkflowGraph` column that holds the canvas, and there is
 * no canvas until the editor saves for the first time — so a fresh project always
 * reads back as `project.workflow === null`, one shape for the editor to handle.
 *
 * `.returning()` gives back the row the database actually wrote, so the caller
 * gets the real `id` and timestamps instead of reconstructing them.
 */
export async function createProject(userId: string, name = 'New Project') {
  const [created] = await db
    .insert(projects)
    .values({ userId, name, workflow: null })
    .returning()

  return created
}

/**
 * Rename `projectId` for `userId` and return the stored row, or `undefined`
 * when no row matched — either the project does not exist or it belongs to
 * someone else, which is the same answer on purpose (see `getProjectById`).
 *
 * `updatedAt` is written by hand: unlike `user`/`session` in `#/db/schema`, the
 * `projects.updated_at` column has only `defaultNow()`, no `$onUpdate`, so a
 * rename would otherwise leave the "Updated:" date on `/dashboard` stuck at
 * creation time. `workflow` is untouched — renaming never edits the canvas.
 *
 * `.returning()` gives back the row as written (post-`trim`, so the caller sees
 * the stored name rather than what was typed).
 */
export async function updateProjectName(
  userId: string,
  projectId: string,
  name: string,
) {
  const [project] = await db
    .update(projects)
    .set({ name, updatedAt: new Date() })
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .returning()

  return project
}

/**
 * The canvas, read off the column so the writer below cannot drift from
 * `#/db/schema`: `workflow` is a nullable jsonb, so the graph stored *in* it is
 * the non-null side of the column type.
 */
type WorkflowGraph = NonNullable<Project['workflow']>

/**
 * Write the canvas of `projectId` — every node with the `data` the user just
 * edited, plus the edges between them — and return the stored row, or
 * `undefined` when no row matched, the same deliberately vague answer
 * `updateProjectName` gives for an unknown or foreign id.
 *
 * `workflow` is the only column touched: renaming goes through
 * `updateProjectName`, and `name` being absent from `set` is what keeps a save
 * from overwriting a title another tab just changed.
 *
 * The whole graph is written in one statement rather than node by node, so the
 * stored board is always a complete board — a request that fails halfway cannot
 * leave half the nodes applied — and a node the user deleted really disappears,
 * because the jsonb is replaced, not merged.
 *
 * `updatedAt` is written by hand for the reason given on `updateProjectName`
 * (`updated_at` has `defaultNow()`, no `$onUpdate`), so a save moves the
 * "Updated:" date on `/dashboard`.
 *
 * The caller sends the persisted shape (`#/db/schema`'s `workflow` `Pick`s):
 * whatever else rides along on the live React Flow nodes is written into the
 * jsonb verbatim and comes back as board state on the next load.
 */
export async function updateProject(
  userId: string,
  projectId: string,
  workflow: WorkflowGraph,
) {
  const [project] = await db
    .update(projects)
    .set({ workflow, updatedAt: new Date() })
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .returning()

  return project
}

/**
 * Delete `projectId` for `userId` and return the row as it was immediately
 * before it went.
 *
 * Owner-scoped for the same reason as every other function here, and equally
 * silent about which id was wrong — a second delete of the same project returns
 * nothing instead of failing, which is why the mutation can treat it as
 * idempotent. Nothing references `project` today, so this one statement is the
 * whole delete, and the rail drops its row through the optimistic mutation in
 * `./hooks` rather than by re-reading the list.
 */
export async function deleteProject(
  userId: string,
  projectId: string,
): Promise<Project | undefined> {
  const rows: Array<Project | undefined> = await db
    .delete(projects)
    .where(and(eq(projects.userId, userId), eq(projects.id, projectId)))
    .returning()

  const [project] = rows

  return project
}
