import { useState } from 'react'
import { useForm } from '@tanstack/react-form-start'
import { IconAlertTriangle, IconTrash } from '@tabler/icons-react'

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'

import { useDeleteUser } from '../hooks/use-user'

/**
 * Danger zone: delete the account, its projects, and its uploads.
 *
 * Retyping the address is friction, not proof of who you are — the session is
 * what authorizes the delete, and the server only checks that the typed address
 * is the one that session belongs to. So the button stays dead until it matches
 * exactly (whitespace and case aside), which is also why the field needs no
 * validator of its own.
 *
 * `useDeleteUser` navigates away on success, so the dialog closes either because
 * it was cancelled or because the account is gone.
 */
export function UserDelete({ email }: { email: string }) {
  const [open, setOpen] = useState(false)
  const remove = useDeleteUser()

  const form = useForm({
    defaultValues: { email: '' },
    onSubmit: async ({ value }) => {
      await remove.mutateAsync(value.email)
      setOpen(false)
    },
  })

  const isConfirmed = (typed: string) =>
    typed.trim().toLowerCase() === email.toLowerCase()
  return (
    <Card className="border border-destructive border-dashed bg-destructive/10">
      <CardHeader>
        <CardTitle>Delete account</CardTitle>
        <CardDescription>
          Permanently delete your account, your projects and your uploads. This
          cannot be undone.
        </CardDescription>
      </CardHeader>

      <CardFooter>
        <AlertDialog
          open={open}
          // Closing is also the reset: a half-typed address must not still be
          // there the next time the dialog opens.
          onOpenChange={(next) => {
            setOpen(next)
            if (!next) form.reset()
          }}
        >
          <AlertDialogTrigger render={<Button variant="destructive" />}>
            <IconTrash data-icon="inline-start" />
            Delete account
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia className="bg-destructive/10">
                <IconAlertTriangle className="text-destructive" />
              </AlertDialogMedia>
              <AlertDialogTitle className="text-destructive">
                Are you absolutely sure?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-destructive-foreground">
                This will permanently delete your account and remove your data
                from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                event.stopPropagation()
                void form.handleSubmit()
              }}
            >
              <FieldGroup>
                <form.Field name="email">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>
                        Type{' '}
                        <span className="font-semibold select-all">
                          {email}
                        </span>{' '}
                        to confirm.
                      </FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="email"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        placeholder={email}
                        autoComplete="off"
                      />
                    </Field>
                  )}
                </form.Field>

                <form.Subscribe
                  selector={(state) => isConfirmed(state.values.email)}
                >
                  {(confirmed) => (
                    <AlertDialogFooter>
                      <AlertDialogCancel render={<Button variant="outline" />}>
                        Cancel
                      </AlertDialogCancel>
                      <Button
                        type="submit"
                        variant="destructive"
                        disabled={!confirmed || remove.isPending}
                      >
                        {remove.isPending && (
                          <Spinner data-icon="inline-start" />
                        )}
                        {remove.isPending ? 'Deleting…' : 'Delete'}
                      </Button>
                    </AlertDialogFooter>
                  )}
                </form.Subscribe>
              </FieldGroup>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  )
}
