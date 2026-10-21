import { format } from 'date-fns'

import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import { toast } from '#/components/ui/toast'
import { authClient } from '#/lib/auth-client'

import { useBillingState } from '../hooks/use-billing'
import { PLANS } from './pricing-card'

/**
 * The plan the signed-in user is on, with the date that matters for it.
 *
 * Reads the shared `billingStateOptions` entry (same query key as the pricing
 * cards and the credit badge), so the settings page costs one Polar call.
 *
 * Deliberately no status chip: the customer state's subscription `status` is
 * Polar's benefit-grant flag (`granted` / `disabled`), not the lifecycle status,
 * so the only honest chip to render here is the plan name.
 */
export const ActiveSubscription = () => {
  const { data, isLoading } = useBillingState()
  const tier = data?.tier ?? 'free'
  // Paid or free: everyone is subscribed to the free product from signup on, so
  // "has a subscription" is not the question the button asks.
  const hasActiveSubscription = tier !== 'free'
  // Display names come from the pricing cards, which are the same three plans —
  // a second map here would drift from the one the user compares against.
  const planName = PLANS.find((plan) => plan.slug === tier)?.name
  const subscription = data?.subscription ?? null

  const openPortal = async () => {
    // better-fetch: a failed call resolves to `{ error }`, it does not throw.
    const { error } = await authClient.customer.portal()
    if (error) {
      toast.add({
        type: 'error',
        title: 'Could not open the billing portal',
        description: error.message,
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium">Current Plan</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-9 w-full" />
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              {subscription === null ? (
                // Not "Free": a customer whose free grant never landed has no
                // plan, and calling it Free offers them an upgrade from nothing.
                <p className="text-muted-foreground text-sm">
                  We could not read your plan. Try again shortly.
                </p>
              ) : (
                <span className="font-semibold">{planName}</span>
              )}
              <Button size="sm" onClick={() => void openPortal()}>
                {hasActiveSubscription ? 'Manage Billing' : 'Upgrade Plan'}
              </Button>
            </div>
            {subscription !== null &&
              (subscription.cancelAtPeriodEnd ? (
                // Period-end cancel: the renewal date is the day they lose the
                // plan, so say "ends" — "renews" would promise the opposite.
                <p className="text-destructive text-sm">
                  Your plan ends on{' '}
                  {format(
                    new Date(subscription.endsAt ?? subscription.renewsAt),
                    'dd MM yyyy',
                  )}
                  .
                </p>
              ) : hasActiveSubscription ? (
                <p className="text-muted-foreground text-sm">
                  Renews on{' '}
                  {format(new Date(subscription.renewsAt), 'dd MM yyyy')}.
                </p>
              ) : (
                // The free plan's period is what re-credits the 200 credits, so
                // this is the date the credit balance is good until.
                <p className="text-muted-foreground text-sm">
                  Credits reset on{' '}
                  {format(new Date(subscription.renewsAt), 'dd MM yyyy')}.
                </p>
              ))}
          </>
        )}
      </CardContent>
    </Card>
  )
}
