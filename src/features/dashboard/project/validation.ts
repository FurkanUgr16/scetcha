import { z } from 'zod'

/**
 * Validation shared by the server functions in `./functions` and the rename
 * form in `#/features/dashboard/components/project-actions`
 * (`file-shared-validation`) — the dialog cannot accept a name the server would
 * then reject, and neither side should have to remember the other's rules.
 *
 * Every `projectId` here is deliberately only "a non-empty string": ownership
 * is what actually guards these mutations (each query in `./data` filters by the
 * session's `userId`, so a foreign id matches no row), and pinning a format
 * would reject real rows without adding any safety.
 */

/**
 * Upper bound for `project.name`.
 *
 * The column is plain `text` with no `check` constraint (`#/db/schema`), so the
 * limit lives here — one number for the validator and the form, not two.
 */
export const PROJECT_NAME_MAX = 120

/**
 * A usable project name.
 *
 * `.trim()` runs before the length checks, so `'   '` fails `min(1)` instead of
 * passing as a three-character name, and the value the handler stores is the
 * trimmed one.
 */
export const projectNameInput = z
  .string()
  .trim()
  .min(1, 'Enter a project name')
  .max(PROJECT_NAME_MAX, `Keep the name under ${PROJECT_NAME_MAX} characters`)

/** The `{ projectId }` body of `getProjectByIdServerFn` / `deleteProjectServerFn`. */
export const projectIdInput = z.object({
  projectId: z.string().min(1),
})

/** Body of `updateProjectNameServerFn` — also the rename form's shape. */
export const renameProjectInput = z.object({
  projectId: z.string().min(1),
  name: projectNameInput,
})

export type ProjectIdInput = z.infer<typeof projectIdInput>
export type RenameProjectInput = z.infer<typeof renameProjectInput>
