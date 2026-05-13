import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog'
import { AlertTriangle, Trash2, Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useUser, useUserDelete } from '../hooks/use-user'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import * as z from 'zod'
import { useForm, useStore } from '@tanstack/react-form'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '#/components/ui/input'

export const userEmailSchema = z.object({
  email: z.email(),
})

const UserDelete = () => {
  const { data: user } = useUser()
  const userDelete = useUserDelete()
  const [open, setOpen] = useState(false)

  const emailCorrection = useForm({
    defaultValues: {
      email: '',
    },
    validators: {
      onSubmit: userEmailSchema,
    },
    onSubmit: async ({ value }) => {
      if (value.email !== user?.email) {
        toast.error('Email does not match')
        return
      }
      try {
        await userDelete.mutateAsync(value.email)
        setOpen(false)
      } catch (error: unknown) {
        if (error instanceof Error) {
          if (!error.message.includes('ResourceNotFound')) {
            toast.error(error.message)
          }
        }
      } finally {
        setOpen(false)
      }
    },
  })

  useEffect(() => {
    if (!open) {
      emailCorrection.reset()
    }
  }, [open])

  const emailValue = useStore(
    emailCorrection.store,
    (state) => state.values.email,
  )

  const isDeleteDisabled = userDelete.isPending || emailValue !== user?.email

  return (
    <Card className="border border-destructive border-dashed bg-destructive/10">
      <CardHeader>
        <CardTitle className="text-destructive flex items-center gap-2 text-lg">
          <AlertTriangle size={20} />
          Danger Zone
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <div>
          <p className="text-destructive">Delete Account</p>
          <p className="text-destructive-foreground">
            Permanently delete your account and all associated data.
          </p>
        </div>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                account and remove your data from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                e.stopPropagation()
                emailCorrection.handleSubmit()
              }}
            >
              <div className="space-y-4 mt-2">
                <emailCorrection.Field
                  name="email"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid

                    return (
                      <div className="space-y-2 pt-2">
                        <FieldLabel>
                          Please type
                          <span className="font-bold select-all">
                            {user?.email}
                          </span>
                          to confirm.
                        </FieldLabel>
                        <Field data-invalid={isInvalid}>
                          <Input
                            type="email"
                            id={field.name}
                            name={field.name}
                            value={field.state.value ?? ''}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            autoComplete="off"
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      </div>
                    )
                  }}
                />
              </div>
              <AlertDialogFooter className="mt-4">
                <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={isDeleteDisabled}
                >
                  {userDelete.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Delete
                </Button>
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  )
}

export default UserDelete
