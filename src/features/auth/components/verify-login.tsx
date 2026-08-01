import { Button } from '@/components/ui/button'
import { FieldDescription, FieldGroup } from '@/components/ui/field'
import { RefreshCwIcon, MailCheckIcon } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { authClient } from '#/lib/auth-client'
import { toast } from 'sonner'

type VerifyPageProp = {
  email: string
}

export const VerifyPage = ({ email }: VerifyPageProp) => {
  useEffect(() => {
    handleCountdown()
  }, [])

  const [count, setCount] = useState(30)

  const interval = useRef<NodeJS.Timeout>(undefined)

  const handleCountdown = (time = 30) => {
    setCount(time)
    interval.current = setInterval(() => {
      setCount((t) => {
        const newT = t - 1
        if (newT <= 0) {
          clearInterval(interval.current!)
          return 0
        }
        return newT
      })
    }, 1000)
  }

  const handleResend = () => {
    authClient.sendVerificationEmail({
      email,
      fetchOptions: {
        onSuccess: () => {
          toast.success('Verification email sent')
        },
        onError: ({ error }) => {
          toast.error(error.message)
        },
      },
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <div className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-full">
            <MailCheckIcon className="size-6" />
          </div>
          <h1 className="text-2xl font-bold">Check your email</h1>
          <p className="text-sm text-balance text-muted-foreground">
            We sent a verification link to{' '}
            <span className="text-foreground font-medium">{email}</span>. Click
            the link in the email to verify your account.
          </p>
        </div>

        <Button
          disabled={count > 0}
          onClick={() => {
            handleCountdown()
            handleResend()
          }}
          variant="outline"
          type="button"
        >
          <RefreshCwIcon />
          {count > 0 ? `Resend in ${count}s` : 'Resend Email'}
        </Button>

        <FieldDescription className="text-center">
          Didn&apos;t get the email? Check your spam folder or try resending.
        </FieldDescription>
      </FieldGroup>
    </div>
  )
}
