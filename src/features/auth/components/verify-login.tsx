import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { useState } from 'react'
import { RefreshCwIcon } from 'lucide-react'

export function InputOTPForm({
  className,
  ...props
}: React.ComponentProps<'form'>) {
  const [otp, setOtp] = useState('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
      }}
      className={cn('flex flex-col gap-6', className)}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Verify your account</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter the verification code we sent to your email
          </p>
        </div>

        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="otp-verification">
              Verification code
            </FieldLabel>
            <Button variant="outline" size="xs" type="button">
              <RefreshCwIcon />
              Resend Code
            </Button>
          </div>
          <InputOTP
            maxLength={6}
            id="otp-verification"
            value={otp}
            onChange={(value) => setOtp(value)}
            containerClassName="justify-center"
            pattern={REGEXP_ONLY_DIGITS}
            required
          >
            <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator className="mx-2" />
            <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </Field>

        <Field>
          <Button type="submit" disabled={otp.length !== 6}>
            Verify
          </Button>
        </Field>

        <FieldDescription className="text-center">
          Didn&apos;t get the code? Check your spam folder or try resending.
        </FieldDescription>
      </FieldGroup>
    </form>
  )
}
