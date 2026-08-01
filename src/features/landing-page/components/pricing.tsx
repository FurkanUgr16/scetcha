import { Link } from '@tanstack/react-router'
import { Button } from '../../../components/ui/button'
import { Check } from 'lucide-react'
import { useHasActiveSubscription } from '#/features/dashboard/hooks/use-subscription'
import { authClient } from '#/lib/auth-client'

type PlansType = {
  name: string
  slug: string
  productId: string
  price: string
  description: string
  credits: string
  features: string[]
  popular?: boolean
  isFreeTrialEnabled?: boolean
}

const PLANS: PlansType[] = [
  {
    name: 'Free',
    slug: 'Free',
    productId: 'e72ea33c-6d64-4847-a2e8-62b30a1d0222',
    price: '$0',
    description: 'Perfect for trying out Scetcha, no credit card needed',
    credits: '200 Monthly Credits',
    isFreeTrialEnabled: false,
    features: ['Access All AI models', '200 Monthly Credits'],
  },
  {
    name: 'Starter',
    slug: 'Starter',
    productId: '3bb5445d-5355-42e5-a201-6e056f2a40f4',
    price: '$24',
    description: 'The sweet spot for creators who create content regularly',
    credits: '2000 Monthly Credits',
    popular: true,
    isFreeTrialEnabled: true,
    features: [
      'Access All AI models',
      '14 Days Free Trial',
      "Additional Top up's",
      '2000 Monthly Credits',
    ],
  },
  {
    name: 'Pro',
    slug: 'Pro',
    productId: '3d6506e2-0102-45af-89c3-3ca0120188f8',
    price: '$48',
    description: 'Built for power users who create every single day',
    credits: '4000 Monthly Credits',
    isFreeTrialEnabled: true,
    features: [
      'Access All AI models',
      '14 Days Free Trial',
      "Additional Top up's",
      'Everything in Starter',
      '4000 Monthly Credits',
    ],
  },
]

export const Pricing = () => {
  const { subscription, hasActiveSubscription } = useHasActiveSubscription()

  const activeSlug = subscription
    ? PLANS.find((plan) => subscription.productId === plan.productId)?.slug
    : null

  const handleCheckout = async (slug: string) => {
    await authClient.checkout({ slug })
  }

  const { data: session } = authClient.useSession()

  const getButtonLabel = (slug: string) => {
    if (session) {
      if (activeSlug === slug) return 'Current Plan'
      if (hasActiveSubscription) return 'Upgrade Plan'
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
                      variant={plan.popular ? 'default' : 'outline'}
                      className="w-full"
                      asChild
                    >
                      <Link to="/signup">{label}</Link>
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
                      disabled={isActive}
                      className="w-full"
                      onClick={() => handleCheckout(plan.slug)}
                    >
                      {label}
                    </Button>
                  )}
                </div>

                <ul className="text-muted-foreground list-outside space-y-3">
                  {plan.features.map((item, i) => (
                    <li key={`item-${i}`} className="flex items-center gap-3">
                      <Check className="text-muted-foreground size-3" />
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
