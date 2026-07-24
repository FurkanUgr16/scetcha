import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from '#/components/ui/card'
import { Button } from '#/components/ui/button'
import { authClient } from '#/lib/auth-client'

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '#/components/ui/empty'
import { Link } from '@tanstack/react-router'
import type { CustomerStateSubscription } from '@polar-sh/sdk/models/components/customerstatesubscription.js'
import { toast } from 'sonner'

type CreditPackageType = {
  slug: string
  credits: number
  price: string
}

const CREDIT_PACKAGE: CreditPackageType[] = [
  {
    slug: '400-credits',
    credits: 400,
    price: '$5',
  },
  {
    slug: '800-credits',
    credits: 800,
    price: '$10',
  },
  {
    slug: '1200-credits',
    credits: 1200,
    price: '$15',
  },
  {
    slug: '1600-credits',
    credits: 1600,
    price: '$20',
  },
] as const

type BuyCreditsProps = {
  isFree: boolean
}

export const BuyCredits = ({ isFree }: BuyCreditsProps) => {
  const handleCheckout = async (slug: string) => {
    try {
      await authClient.checkout({ slug })
    } catch (error) {
      toast.error('Failed to buy credits. Please try again.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2>Buy Credits</h2>
        <p> Top up your credits anytime. Credits never expire.</p>
      </div>
      {isFree ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>This Feature is Available on Premium Plans</EmptyTitle>
            <EmptyDescription>
              You can't buy top-up credits on the Free plan. Switch to a premium
              plan to add credits whenever you need them.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild size={'lg'}>
              <Link to="/pricing">Check Our Plans</Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid grid-cols-2 gap-6">
          {CREDIT_PACKAGE.map((pack) => (
            <Card key={pack.slug}>
              <CardHeader className="flex items-center justify-between">
                <CardTitle>{pack.credits} Credits</CardTitle>
                <CardDescription className="text-lg">
                  {pack.price}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => handleCheckout(pack.slug)}>
                  Buy {pack.credits} Credits
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
