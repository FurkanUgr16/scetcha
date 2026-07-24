import { Button } from './ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card'
import { Check } from 'lucide-react'
import { Badge } from './ui/badge'
import { Separator } from './ui/separator'
import { useHasActiveSubscription } from '#/features/dashboard/hooks/use-subscription'
import { authClient } from '#/lib/auth-client'

type PlansType = {
  name: string
  slug: string
  productId: string
  price: string
  description: string
  credits: string
  variant:
    | 'link'
    | 'outline'
    | 'default'
    | 'secondary'
    | 'ghost'
    | 'destructive'
  recomended?: boolean
  isFreeTrialEnabled?: boolean
}

const PLANS: PlansType[] = [
  {
    name: 'Free',
    slug: 'Free',
    productId: 'e72ea33c-6d64-4847-a2e8-62b30a1d0222',
    price: '$0 / mo',
    description: 'Perfect for trying out Scetcha, no credit card needed',
    credits: '200 Montly Credits',
    variant: 'outline' as const,
    isFreeTrialEnabled: false,
  },
  {
    name: 'Starter',
    slug: 'Starter',
    productId: '3bb5445d-5355-42e5-a201-6e056f2a40f4',
    price: '$24 / mo',
    description: 'The sweet spot for creators who create content regularly',
    credits: '2000 Montly Credits',
    variant: 'default' as const,
    recomended: true,
    isFreeTrialEnabled: true,
  },
  {
    name: 'Pro',
    slug: 'Pro',
    productId: '3d6506e2-0102-45af-89c3-3ca0120188f8',
    price: '$48 / mo',
    description: 'Built for power users who create every single day',
    credits: '4000 Montly Credits',
    variant: 'outline' as const,
    isFreeTrialEnabled: true,
  },
]

export default function Pricing({
  isButtonVisible = false,
}: {
  isButtonVisible: boolean
}) {
  const { subscription, hasActiveSubscription } = useHasActiveSubscription()

  const activeSlug = subscription
    ? PLANS.find((plan) => subscription.productId === plan.productId)?.slug
    : null

  const handleCheckout = async (slug: string) => {
    await authClient.checkout({ slug })
  }

  const getButtonLabel = (slug: string) => {
    if (activeSlug === slug) return 'Current Plan'
    if (hasActiveSubscription) return 'Upgrade Plan'

    return 'Get Started'
  }

  return (
    <section>
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl space-y-6 text-center">
          <h1 className="text-center text-4xl font-semibold lg:text-5xl">
            Choose the Plan That's Right for You
          </h1>
        </div>

        <div className="mt-8 grid gap-6 md:mt-20 md:grid-cols-3">
          {PLANS.map((plan) => {
            const isActive = activeSlug === plan.slug
            const label = getButtonLabel(plan.slug)
            return (
              <Card key={plan.slug} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-medium">{plan.name}</CardTitle>
                    {plan.recomended && (
                      <Badge className="font-medium">Recomended</Badge>
                    )}
                  </div>
                  <span className="my-3 block text-2xl font-semibold">
                    {plan.price}
                  </span>
                  <CardDescription className="text-sm">
                    {plan.description}
                  </CardDescription>
                  {isButtonVisible && (
                    <Button
                      className="mt-4 w-full"
                      variant={isActive ? 'outline' : plan.variant}
                      disabled={isActive}
                      onClick={() => {
                        !isActive && handleCheckout(plan.slug)
                      }}
                    >
                      {label}
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <Separator />
                  <ul className="list-outside space-y-3 text-sm">
                    {[
                      'Access All AI models',
                      plan.isFreeTrialEnabled && '14 Days Free Trial',
                      plan.name !== 'Free' &&
                        plan.name !== 'Pro' &&
                        'Everything in Free',
                      plan.name !== 'Free' && "Additional Top up's",
                      plan.name !== 'Free' &&
                        plan.name !== 'Starter' &&
                        'Everything in Starter',
                      plan.credits,
                    ]
                      .filter(Boolean)
                      .map((item, index) => (
                        <li
                          className="flex items-center gap-2"
                          key={`item-${index}`}
                        >
                          <Check className="size-3" />
                          {item}
                        </li>
                      ))}
                  </ul>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
