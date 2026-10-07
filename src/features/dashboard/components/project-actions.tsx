import { useState } from 'react'
import { useForm } from '@tanstack/react-form-start'
import {
  IconAlertTriangle,
  IconDots,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react'

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '#/components/ui/alert-dialog'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { SidebarMenuAction } from '#/components/ui/sidebar'
import { Spinner } from '#/components/ui/spinner'
import {
  useDeleteProject,
  useUpdateProjectName,
} from '#/features/dashboard/project/hooks'
import {
  PROJECT_NAME_MAX,
  renameProjectInput,
} from '#/features/dashboard/project/validation'

import type { Project } from '#/db/schema'

/**
 * Per-project actions for a rail row: rename and delete.
 *
 * Both mutations are optimistic and cache-owned (`useUpdateProjectName` /
 * `useDeleteProject`), which is what lets the two dialogs below close the
 * *moment* they are confirmed instead of waiting for the request: the row
 * already shows the outcome, and a failure rolls the cache back and toasts. It
 * is also why deleting stays correct even though confirming removes the row and
 * therefore this component — a mutation lives in the `QueryCache`, not in the
 * component that started it, so the rollback/invalidate still runs.
 *
 * The dialogs are rendered *beside* the menu rather than inside it. Base UI
 * documents that combination exactly: control the dialog state and open it from
 * the item's `onClick`, so the menu closes on its own terms and the dialog takes
 * focus from there — no focus fight between two floating layers.
 *
 * `SidebarMenuAction` (never a button nested in the row) is the sidebar's own
 * slot for this: it is absolutely positioned inside `SidebarMenuItem`, so it
 * sits *next to* the row's `<a>`, the row keeps reserving `pr-8` for it, and
 * `showOnHover` keeps the rail quiet until the pointer or keyboard reaches the
 * row. It hides itself while the rail is collapsed — these actions belong with
 * the readable name, not with the glyph.
 */
export function ProjectActions({
  userId,
  project,
}: {
  userId: string
  project: Project
}) {
  const [isRenameOpen, setRenameOpen] = useState(false)
  const [isDeleteOpen, setDeleteOpen] = useState(false)

  // Only the delete needs its mutation here (its confirm button lives in this
  // component's tree and its `isPending` is what blocks a second confirm); the
  // rename form owns its own.
  const remove = useDeleteProject(userId)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuAction
              showOnHover
              aria-label={`Actions for ${project.name}`}
            />
          }
        >
          <IconDots />
        </DropdownMenuTrigger>

        {/* `side="right"` so the popup clears the rail instead of covering the
            rows under it — the same direction the row tooltip opens in. */}
        <DropdownMenuContent side="right" align="start">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setRenameOpen(true)}>
              <IconPencil />
              <span>Rename</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => setDeleteOpen(true)}
            >
              <IconTrash />
              <span>Delete</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <RenameProjectDialog
        userId={userId}
        project={project}
        open={isRenameOpen}
        onOpenChange={setRenameOpen}
      />

      <AlertDialog open={isDeleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia>
              <IconAlertTriangle />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete “{project.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              The project and its canvas are deleted for good. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {/* `AlertDialogCancel` is Base UI's `AlertDialog.Close` wearing a
                `Button` — it is the *dismiss* half of the pair, which is why
                `variant="destructive"` is what turns it into the confirm
                button. Clicking it closes the dialog and fires the mutation in
                one gesture: the optimistic row removal is the feedback, so
                holding the dialog open for the request would only delay the
                toast the mutation raises on failure. */}
            <AlertDialogCancel
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate({ projectId: project.id })}
            >
              <IconTrash />
              Delete
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

/**
 * Rename form for one project.
 *
 * The same house pattern as the auth forms — `useForm` validated `onSubmit` by
 * the *server's own* schema (`renameProjectInput`), so the dialog cannot accept
 * a name the handler would reject, and `value` arrives already trimmed
 * (`file-shared-validation`). `projectId` rides along as a default value rather
 * than a rendered field: it is not editable, it just makes the validated submit
 * value exactly the mutation's input. `maxLength` is the same
 * `PROJECT_NAME_MAX`, so the length message can only be reached by pasting.
 *
 * `mutateAsync` rather than `mutate` because closing is conditional: a rejected
 * rename must leave the dialog open with the text still editable. The failure is
 * reported once, by the mutation's `onError` (rollback + toast), so the `catch`
 * here only keeps the rejection out of form state.
 *
 * Rendered only while its `Dialog` is open (`DialogContent` portals when open),
 * so `defaultValues` are re-read from the row on every open — including the name
 * the previous rename just wrote.
 */
function RenameProjectDialog({
  userId,
  project,
  open,
  onOpenChange,
}: {
  userId: string
  project: Project
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const rename = useUpdateProjectName(userId)

  const form = useForm({
    defaultValues: { projectId: project.id, name: project.name },
    validators: { onSubmit: renameProjectInput },
    onSubmit: async ({ value }) => {
      try {
        await rename.mutateAsync(value)
      } catch {
        // Rolled back and toasted by the mutation — stay open, let them fix it.
        return
      }

      onOpenChange(false)
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>
            The name is shown in the sidebar and on the dashboard.
          </DialogDescription>
        </DialogHeader>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void form.handleSubmit()
          }}
        >
          <FieldGroup>
            <form.Field name="name">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      aria-invalid={isInvalid}
                      maxLength={PROJECT_NAME_MAX}
                      autoComplete="off"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            </form.Field>

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <DialogFooter>
                  <DialogClose
                    render={<Button variant="outline" type="button" />}
                  >
                    Cancel
                  </DialogClose>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Spinner data-icon="inline-start" />}
                    {isSubmitting ? 'Saving…' : 'Save'}
                  </Button>
                </DialogFooter>
              )}
            </form.Subscribe>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
