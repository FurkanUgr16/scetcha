import { Button } from '@/components/ui/button'
import { FieldDescription, FieldGroup } from '@/components/ui/field'
import { RefreshCwIcon, MailCheckIcon } from 'lucide-react'

type VerifyPageProp = {
  email: string
}

export const VerifyPage = ({ email }: VerifyPageProp) => {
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

        <Button variant="outline" type="button">
          <RefreshCwIcon />
          Resend Email
        </Button>

        <FieldDescription className="text-center">
          Didn&apos;t get the email? Check your spam folder or try resending.
        </FieldDescription>
      </FieldGroup>
    </div>
  )
}
