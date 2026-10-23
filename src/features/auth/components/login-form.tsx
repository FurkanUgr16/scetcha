import { useState } from 'react'
import { useForm } from '@tanstack/react-form-start'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  IconBrandGithub,
  IconBrandGoogle,
  IconEye,
  IconEyeOff,
} from '@tabler/icons-react'
import * as z from 'zod'
import { usePostHog } from '@posthog/react'

import { authClient } from '#/lib/auth-client'
import { Button } from '#/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '#/components/ui/input-group'
import { Spinner } from '#/components/ui/spinner'
import { toast } from '#/components/ui/toast'
import { cn } from '#/lib/utils'
import { PAGINATION } from '#/features/dashboard/project/params'

/**
 * Client-side gate before the request goes out. `minPasswordLength` mirrors
 * `emailAndPassword.minPasswordLength` in `#/lib/auth` — keep the two in sync;
 * Better Auth is still the authority, and its error is surfaced from the
 * response if the two ever disagree.
 */
const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

/**
 * Email/password sign-in.
 *
 * Rendered inside the `/_auth` layout (`src/routes/_auth/route.tsx`), which
 * already owns the page chrome — this is just the form.
 */
export function LoginForm({
  className,
  ...props
}: React.ComponentProps<'form'>) {
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()
  const posthog = usePostHog()

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const { error } = await authClient.signIn.email({
          email: value.email,
          password: value.password,
        })

        if (error) {
          toast.add({
            title: 'Could not sign in',
            description: error.message || 'Check your email and password.',
            type: 'error',
          })
          return
        }
      } catch {
        // better-auth returns `error` for rejected credentials; it throws only
        // when the request itself never reached `/api/auth`.
        toast.add({
          title: 'Could not sign in',
          description: 'Network error — please try again.',
          type: 'error',
        })
        return
      }

      posthog.capture('user_signed_in')
      toast.add({ title: 'Welcome back', type: 'success' })
      // `replace`: keep /login out of history so Back does not return to a
      // form the user has already completed.
      await navigate({
        to: '/dashboard',
        replace: true,
        search: {
          page: PAGINATION.DEFAULT_PAGE,
          pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
          search: '',
        },
      })
    },
  })

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
      className={cn('flex flex-col gap-6', className)}
      {...props}
    >
      {/* `gap` beats FieldGroup's default `gap-10` (~200px of pure whitespace —
          that alone is what pushed the form past one screen), `gap-2` is shadcn's
          own label↔field spacing. Both ramp up with window height, so a tall window
          stays airy instead of cramped. */}
      <FieldGroup className="gap-3 [&>[data-slot=field]]:gap-2 [@media(min-height:700px)]:gap-4 [@media(min-height:800px)]:gap-6">
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Login to your account</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter your email below to login to your account
          </p>
        </div>

        <form.Field name="email">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid || undefined}>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="m@example.com"
                  autoComplete="email"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>

        <form.Field name="password">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid || undefined}>
                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id={field.name}
                    name={field.name}
                    type={showPassword ? 'text' : 'password'}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    autoComplete="current-password"
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-sm"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-pressed={showPassword}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                    >
                      {showPassword ? <IconEye /> : <IconEyeOff />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>

        <Field>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Spinner data-icon="inline-start" />}
                {isSubmitting ? 'Logging in...' : 'Login'}
              </Button>
            )}
          </form.Subscribe>
        </Field>

        <FieldSeparator>Or continue with</FieldSeparator>

        <Field>
          <div className="flex items-center justify-center gap-4">
            {/*
              TODO: social sign-in. Disabled until `socialProviders` is added to
              `#/lib/auth` (and the client secret/redirect URIs are configured at
              the provider). Then call:
              authClient.signIn.social({ provider: 'google', callbackURL: '/dashboard' })
            */}
            <Button variant="outline" type="button" disabled>
              <IconBrandGoogle data-icon="inline-start" />
              Google
            </Button>
            <Button variant="outline" type="button" disabled>
              <IconBrandGithub data-icon="inline-start" />
              GitHub
            </Button>
          </div>
          <FieldDescription className="text-center ">
            <span className="text-muted-foreground">
              Don&apos;t have an account?
            </span>{' '}
            <Link to="/signup" className="underline underline-offset-4">
              Sign up
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
