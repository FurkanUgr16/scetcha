import { useForm } from '@tanstack/react-form-start'

import { Button } from '#/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Separator } from '#/components/ui/separator'
import { Skeleton } from '#/components/ui/skeleton'
import { Spinner } from '#/components/ui/spinner'

import type { User } from '#/lib/auth'

import { UserDelete } from './user-delete'
import { UserImage } from './user-image'
import { useUpdateUser, useUser } from '../hooks/use-user'
import { updateProfileSchema, type UpdateProfileValues } from '../functions'

/**
 * The profile section of settings: photo, name, the email that cannot be
 * changed here, and the danger zone.
 *
 * The form mounts only once the session user has resolved — `useForm` reads
 * `defaultValues` on its first render and never re-applies them, so mounting
 * early would leave the name field empty for a user who does have one.
 */
export function UserSettings() {
  const { data: user, isError } = useUser()

  if (isError) {
    return (
      <p className="text-sm text-muted-foreground">
        Could not load your profile — reload the page.
      </p>
    )
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="size-20 rounded-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <ProfileForm user={user} />
      <Separator />
      <UserDelete email={user.email} />
    </div>
  )
}

/**
 * Name and photo, one request.
 *
 * The picked file lives in the form (not in local state) so that `Cancel` —
 * `form.reset()` — puts both the old name and the "no new photo" state back.
 * Validation runs on submit only, the way the other forms here do it; the file
 * itself is checked by the picker and again by `uploadUserAsset`.
 */
function ProfileForm({ user }: { user: User }) {
  const update = useUpdateUser()

  // Annotated so the form's value type matches `updateProfileSchema`'s input
  // exactly — inferring it from the literal would type `file` as a required
  // property and the validator would no longer line up.
  const defaultValues: UpdateProfileValues = {
    name: user.name,
    file: undefined,
  }

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: updateProfileSchema,
    },
    onSubmit: async ({ value }) => {
      await update.mutateAsync(value)
      // The picked file is uploaded and `user.image` now renders it, so the
      // pending-upload row has to go — otherwise it keeps offering a file that
      // is already saved (and re-sends it on the next save).
      form.setFieldValue('file', undefined)
    },
  })

  return (
    <div className="flex flex-col gap-4 overflow-auto">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">Personal information</h2>
        <p className="text-sm text-muted-foreground">
          Update your photo and personal details.
        </p>
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name="file">
            {(field) => (
              <Field>
                <UserImage
                  value={field.state.value}
                  onChange={(file) => field.handleChange(file)}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="name">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid

              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor={field.name}>Full name</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={isInvalid}
                    autoComplete="name"
                    maxLength={60}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>

          <Field data-disabled>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              value={user.email}
              readOnly
              disabled
            />
            <FieldDescription>
              Your email address is how you sign in and cannot be changed here.
            </FieldDescription>
          </Field>

          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => form.reset()}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Spinner data-icon="inline-start" />}
                  {isSubmitting ? 'Saving…' : 'Save changes'}
                </Button>
              </div>
            )}
          </form.Subscribe>
        </FieldGroup>
      </form>
    </div>
  )
}
