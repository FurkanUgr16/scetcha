import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Spinner } from '#/components/ui/spinner'
import { useHasActiveSubscription } from '#/features/dashboard/hooks/use-subscription'
import { authClient } from '#/lib/auth-client'
import { createFileRoute, Link } from '@tanstack/react-router'
import { format } from 'date-fns'

export const Route = createFileRoute('/settings/billing/')({
  component: RouteComponent,
})

// TODO: subs and billing management

const PLAN_NAMES: Record<string, string> = {
  'e72ea33c-6d64-4847-a2e8-62b30a1d0222': 'Free',
  '3bb5445d-5355-42e5-a201-6e056f2a40f4': 'Starter',
  '3d6506e2-0102-45af-89c3-3ca0120188f8': 'Pro',
}

function RouteComponent() {
  const { subscription, hasActiveSubscription, isLoading } =
    useHasActiveSubscription()

  const isFree =
    subscription?.productId === 'e72ea33c-6d64-4847-a2e8-62b30a1d0222'

  if (isLoading) return <Spinner className="animate-spin" />

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Current Plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {hasActiveSubscription && subscription && (
            <>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">
                      {PLAN_NAMES[subscription.productId] ?? 'Unknown Plan'}
                    </span>
                    <Badge
                      className={
                        subscription.status === 'active'
                          ? 'bg-green-500'
                          : 'bg-blue-500'
                      }
                      variant={'secondary'}
                    >
                      {subscription.status}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Renews on{' '}
                    {format(
                      new Date(subscription.currentPeriodEnd),
                      'dd MM yyyy',
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => authClient.customer.portal()}
                  >
                    {isFree ? 'Upgrade Plan' : 'Manage Billing'}
                  </Button>
                </div>
              </div>

              {subscription.cancelAtPeriodEnd && (
                <p className="text-destructive text-sm">
                  Your plan will be canceled on{' '}
                  {format(
                    new Date(subscription.currentPeriodEnd),
                    'dd MM yyyy',
                  )}
                  .
                </p>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
