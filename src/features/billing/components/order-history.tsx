import { format } from 'date-fns'

import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
// Type-only: the Polar SDK stays out of the client bundle, same as `Tier` in
// `./pricing-card`. This is the shape the customer-portal orders endpoint returns.
import type { models } from '@polar-sh/sdk/2026-10'

import { useBillingOrders } from '../hooks/use-billing'

type Order = models.CustomerOrder

/** Why the money moved — Polar's `billing_reason`, in customer words. */
export const BILLING_REASON: Record<Order['billing_reason'], string> = {
  purchase: 'One-time purchase',
  subscription_create: 'Subscription started',
  subscription_cycle: 'Renewal',
  subscription_update: 'Plan change',
  subscription_meter_cycle: 'Usage',
}

/** Shown only for a row that is not `paid`, so a failed or refunded charge is
 * never listed as if it had simply gone through. */
export const ORDER_STATUS: Record<Exclude<Order['status'], 'paid'>, string> = {
  draft: 'Draft',
  pending: 'Payment pending',
  refunded: 'Refunded',
  partially_refunded: 'Partially refunded',
  void: 'Not collected',
}

/**
 * Polar amounts are in the smallest currency unit (2400 = $24.00) and carry the
 * ISO code they were billed in, so the number is formatted rather than the
 * product price printed — a renewal, a proration and a discounted order differ.
 */
export const orderAmount = (order: Pick<Order, 'total_amount' | 'currency'>) =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: order.currency.toUpperCase(),
  }).format(order.total_amount / 100)

/**
 * The customer's own payment history — the last 10 orders, newest first.
 *
 * Read through {@link billingOrdersOptions} (customer-portal API, scoped to the
 * session's customer). Invoices themselves stay in the Polar portal: the
 * better-auth plugin exposes no invoice action, and the button that opens the
 * portal is already on the card above.
 */
export const OrderHistory = () => {
  const { data, isLoading, error } = useBillingOrders()
  const orders = data?.items ?? []

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium">Billing History</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-10 w-full" />
            ))}
          </div>
        ) : error ? (
          // Not "No payments yet": a failed read would then claim the customer
          // has never paid.
          <p className="text-muted-foreground text-sm">
            We could not load your billing history. Try again shortly.
          </p>
        ) : orders.length === 0 ? (
          <p className="text-muted-foreground text-sm">No payments yet.</p>
        ) : (
          <ul className="divide-border divide-y">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {order.product?.name ?? order.description}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {BILLING_REASON[order.billing_reason]} ·{' '}
                    {format(new Date(order.created_at), 'dd MM yyyy')}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-medium tabular-nums">
                    {orderAmount(order)}
                  </p>
                  {order.status !== 'paid' && (
                    <p className="text-destructive text-xs">
                      {ORDER_STATUS[order.status]}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
