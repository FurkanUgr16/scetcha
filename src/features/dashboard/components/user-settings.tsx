import * as z from 'zod'
import { useForm } from '@tanstack/react-form'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Avatar, AvatarImage } from '@/components/ui/avatar'

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { UploadCloud } from 'lucide-react'
import { useUser, useUpdateUser } from '../hooks/use-user'
import UserDelete from './user-delete'

export const userSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  image: z.string().optional(),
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
          {/* TODO: user image upload */}
          <div className="flex items-center gap-6">
            <Avatar className="size-20 border-2 border-background">
              <AvatarImage
                src={
                  user?.image ||
                  `https://api.dicebear.com/9.x/glass/svg?seed=${user?.name}`
                }
              />
            </Avatar>

            <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 hover:bg-accent/50 transition-colors cursor-pointer group">
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 rounded-full bg-secondary">
                  <UploadCloud className="size-5 text-muted-foreground" />
                </div>
                <p className="text-sm">
                  <span className="font-semibold text-primary">
                    Click to upload
                  </span>{' '}
                  or drag and drop
                </p>
                <p className="text-xs text-muted-foreground uppercase">
                  PNG, JPG or GIF (max. 2MB)
                </p>
              </div>
            </div>
          </div>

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
            <Button variant={'ghost'} type="button">
              Cancel
            </Button>
            <Button disabled={userUpdate.isPending} type="submit">
              Save Changes
            </Button>
          </div>
        </FieldGroup>
      </form>

      <UserDelete />
    </div>
  )
}

export default UserSettings
