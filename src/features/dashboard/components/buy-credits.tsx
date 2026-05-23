import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
  CardAction,
} from '#/components/ui/card'
import { Button } from '#/components/ui/button'
import { authClient } from '#/lib/auth-client'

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

export const BuyCredits = () => {
  const handleCheckout = async (slug: string) => {
    await authClient.checkout({ slug })
  }
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2>Buy Credits</h2>
        <p> Top up your credits anytime. Credits never expire.</p>
      </div>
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
    </div>
  )
}
