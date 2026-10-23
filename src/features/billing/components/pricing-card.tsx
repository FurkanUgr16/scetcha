import { Link } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { usePostHog } from '@posthog/react'
import { Button } from '../../../components/ui/button'
import { IconCheck } from '@tabler/icons-react'
import { downgradeToFree } from '#/features/billing/functions'
import { billingKeys } from '#/features/billing/hooks/use-billing'
import { useHasActiveSubscription } from '#/features/billing/hooks/use-has-active-subscription'
import { toast } from '#/components/ui/toast'
import { authClient } from '#/lib/auth-client'
// Type-only: `#/lib/polar` pulls the Polar server SDK, never a value import here.
import type { Tier } from '#/lib/polar'

type PlansType = {
  name: string
  /** The tier name, which is the Polar checkout slug (`#/lib/auth`). */
  slug: Tier
  price: string
  description: string
  credits: string
  features: string[]
  popular?: boolean
  isFreeTrialEnabled?: boolean
}

export const PLANS: PlansType[] = [
  {
    name: 'Free',
    slug: 'free',
    price: '$0',
    description: 'Perfect for trying out Scetcha, no credit card needed',
    credits: '200 Monthly Credits',
    isFreeTrialEnabled: false,
    features: ['200 Monthly Credits'],
  },
  {
    name: 'Starter',
    slug: 'pro',
    price: '$24',
    description: 'The sweet spot for creators who create content regularly',
    credits: '2000 Monthly Credits',
    popular: true,
    isFreeTrialEnabled: true,
    features: ['2000 Monthly Credits'],
  },
  {
    name: 'Pro',
    slug: 'enterprise',
    price: '$48',
    description: 'Built for power users who create every single day',
    credits: '4000 Monthly Credits',
    isFreeTrialEnabled: true,
    features: ['4000 Monthly Credits'],
  },
]

export const Pricing = () => {
  const { data: session } = authClient.useSession()
  // Anonymous visitors never ask for the billing state — see the hook.
  const { tier, hasActiveSubscription, isLoading } = useHasActiveSubscription(
    session != null,
  )
  const queryClient = useQueryClient()
  const posthog = usePostHog()

  // `tier` is `'free'` while the first read is in flight — null until then, so
  // no card claims "Current Plan" before the real plan is known. Signed out, no
  // read happens at all, so nobody owns a plan either.
  const activeSlug: Tier | null = session && !isLoading ? tier : null

  const handlePlanClick = async (slug: Tier) => {
    if (slug === 'free') {
      // Free is never checked out: it is re-granted server-side (and the paid
      // subscription is revoked for good), so the user confirms it first.
      if (
        !window.confirm(
          'Switch back to the Free plan? Your paid plan ends now.',
        )
      )
        return
      try {
        await downgradeToFree()
        posthog.capture('subscription_downgraded')
        await queryClient.invalidateQueries({ queryKey: billingKeys.all })
      } catch (error) {
        toast.add({
          type: 'error',
          title: 'Failed to switch to the Free plan',
          description: error instanceof Error ? error.message : String(error),
        })
      }
      return
    }
    // better-fetch: checkout failures come back as `error`, they do not throw.
    const { error } = await authClient.checkout({ slug })
    if (error) {
      toast.add({
        type: 'error',
        title: 'Failed to start checkout',
        description: error.message,
      })
      return
    }

    posthog.capture('checkout_started', { plan: slug })
  }

  const getButtonLabel = (slug: Tier) => {
    if (session) {
      if (activeSlug === slug) return 'Current Plan'
      if (hasActiveSubscription) {
        return slug === 'free' ? 'Downgrade to Free' : 'Upgrade Plan'
      }
    }
    return 'Get Started'
  }

  return (
    <section id="pricing">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl space-y-6 text-center">
          <h1 className="text-center text-4xl font-semibold lg:text-5xl">
            Choose the Plan That's Right for You
          </h1>
        </div>

        <div className="mt-12 grid gap-6 border *:p-8 max-lg:mx-auto max-lg:max-w-sm lg:mt-20 lg:grid-cols-3">
          {PLANS.map((plan, index) => {
            const isActive = activeSlug === plan.slug
            const label = getButtonLabel(plan.slug)
            const borderClass =
              index === 0
                ? 'max-lg:border-b lg:border-r'
                : index === 1
                  ? 'max-lg:border-y lg:border-x'
                  : 'max-lg:border-t lg:border-l'

            return (
              <div
                key={plan.slug}
                className={
                  plan.popular
                    ? `bg-card relative flex flex-col gap-8 shadow-xl ${borderClass}`
                    : `flex flex-col gap-8 ${borderClass}`
                }
              >
                {plan.popular && (
                  <div className="inset-ring inset-ring-foreground/10 absolute right-0 top-0 w-fit -translate-y-px translate-x-px rounded-bl bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200 [corner-shape:bevel]">
                    Popular
                  </div>
                )}
                <div>
                  <p className="text-lg font-medium">{plan.name}</p>
                  <p className="text-muted-foreground text-lg font-medium">
                    {plan.description}
                  </p>

                  <div className="my-8 block text-4xl font-medium tracking-tight">
                    {plan.price}{' '}
                    <span className="text-muted-foreground text-lg">/mo</span>
                  </div>
                  {!session ? (
                    <Button
                      render={<Link to="/signup" />}
                      // render prop is a <Link> → an <a>, not a native button
                      nativeButton={false}
                      variant={plan.popular ? 'default' : 'outline'}
                      className="w-full"
                    >
                      {label}
                    </Button>
                  ) : (
                    <Button
                      variant={
                        isActive
                          ? 'outline'
                          : plan.popular
                            ? 'default'
                            : 'outline'
                      }
                      disabled={isActive || isLoading}
                      className="w-full"
                      onClick={() => handlePlanClick(plan.slug)}
                    >
                      {label}
                    </Button>
                  )}
                </div>

                <ul className="text-muted-foreground list-outside space-y-3">
                  {plan.features.map((item, i) => (
                    <li key={`item-${i}`} className="flex items-center gap-3">
                      <IconCheck className="text-muted-foreground size-3" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
