import * as z from 'zod'
import { useForm } from '@tanstack/react-form'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { useUser, useUpdateUser } from '../hooks/use-user'
import UserDelete from './user-delete'
import { Separator } from '#/components/ui/separator'
import UserImage from './user-image'

const userSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  image: z.file().optional(),
})

const UserSettings = () => {
  const { data: user } = useUser()
  const userUpdate = useUpdateUser()

  const userForm = useForm({
    defaultValues: {
      fullName: user?.name || '',
      image: user?.image || undefined,
    } as z.infer<typeof userSchema>,
    validators: {
      onSubmit: userSchema,
      onChange: userSchema,
    },
    onSubmit: async ({ value }) => {
      await userUpdate.mutateAsync(value)
    },
  })

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold">Personal Information</h3>
        <p className="text-sm text-muted-foreground">
          Update your photo and personal details
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          userForm.handleSubmit()
        }}
      >
        <FieldGroup>
          <userForm.Field
            name="image"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid

              return (
                <Field>
                  <UserImage
                    key={user?.image}
                    onChange={(value) => field.handleChange(value)}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />

          <userForm.Field
            name="fullName"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid

              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Full Name</FieldLabel>
                  <Input
                    type="text"
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    placeholder={userForm.state.values.fullName}
                    autoComplete="off"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          />

          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input type="email" value={user?.email ?? ''} readOnly disabled />
          </Field>

          <div className="flex items-center justify-end gap-4">
            <Button
              onClick={() => userForm.reset()}
              variant={'ghost'}
              type="button"
            >
              Cancel
            </Button>
            <Button disabled={userUpdate.isPending} type="submit">
              Save Changes
            </Button>
          </div>
        </FieldGroup>
      </form>

      <Separator />

      <UserDelete />
    </div>
  )
}

export default UserSettings
