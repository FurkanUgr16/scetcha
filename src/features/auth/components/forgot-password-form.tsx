import { useForm } from '@tanstack/react-form'
import z from 'zod'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { authClient } from '#/lib/auth-client'
import { useTransition } from 'react'
import { toast } from 'sonner'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'

const forgotPasswordFormSchema = z.object({
  email: z.email(),
})

export const ForgotPassworForm = ({
  className,
  ...props
}: React.ComponentProps<'form'>) => {
  const [isPending, startTransition] = useTransition()

  const form = useForm({
    defaultValues: {
      email: '',
    },
    validators: {
      onSubmit: forgotPasswordFormSchema,
    },
    onSubmit: ({ value }) => {
      startTransition(async () => {
        await authClient.requestPasswordReset({
          email: value.email,
          redirectTo: '/_auth/reset-password',
          fetchOptions: {
            onSuccess: () => {
              toast.success(
                'Password reset link sent to your email, please check your inbox',
              )
            },
            onError: ({ error }) => {
              toast.error(error.message)
            },
          },
        })
      })
    },
  })
  return (
    <form
      className={cn('flex flex-col gap-4', className)}
      {...props}
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Reset your password</h1>
          <p className="text-sm text-balance text-muted-foreground">
            No worries, we'll send you reset instructions.
          </p>
        </div>

        <form.Field
          name="email"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  type="email"
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="m@example.com"
                  autoComplete="off"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

        <Field>
          <Button disabled={isPending} type="submit">
            {isPending ? 'Loading...' : 'Send Reset Link'}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
