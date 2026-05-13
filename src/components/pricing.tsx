import { Link } from '@tanstack/react-router'
import { Button } from './ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './ui/card'
import { Check } from 'lucide-react'

export default function Pricing() {
  {
    /* TODO: add pricing links */
  }
  return (
    <section className="py-16 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl space-y-6 text-center">
          <h1 className="text-center text-4xl font-semibold lg:text-5xl">
            Pricing that Scales with You
          </h1>
          <p>
            Gemini is evolving to be more than just the models. It supports an
            entire to the APIs and platforms helping developers and businesses
            innovate.
          </p>
        </div>

        {/* Kartların eşit boyda uzaması için grid items-stretch varsayılan gelir, h-full kartlara verilir */}
        <div className="mt-8 grid gap-6 md:mt-20 md:grid-cols-3">
          {/* FREE CARD */}
          <Card className="flex h-full flex-col">
            <CardHeader>
              <CardTitle className="font-medium">Free</CardTitle>
              <span className="my-3 block text-2xl font-semibold">$0 / mo</span>
              <CardDescription className="text-sm">Per editor</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <hr className="border-dashed" />
              <ul className="list-outside space-y-3 text-sm">
                {[
                  'Basic Analytics Dashboard',
                  '5GB Cloud Storage',
                  'Email and Chat Support',
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check className="size-3" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter className="mt-auto">
              <Button asChild variant="outline" className="w-full">
                <Link to={'/'}>Get Started</Link>
              </Button>
            </CardFooter>
          </Card>

          {/* PRO CARD */}
          {/* overflow-visible eklendi (badge kesilmesin diye) ve h-full verildi */}
          <Card className="relative flex h-full flex-col overflow-visible border-primary shadow-lg">
            {/* Ortalamak için left-1/2 -translate-x-1/2 kullanıldı ve background düzeltildi */}
            <span className="absolute -top-3 left-1/2 flex h-6 w-fit -translate-x-1/2 items-center rounded-full bg-gradient-to-br from-purple-400 to-amber-300 px-3 py-1 text-xs font-medium text-amber-950 ring-1 ring-inset ring-white/20 ring-offset-1 ring-offset-gray-950/5">
              Popular
            </span>

            <CardHeader>
              <CardTitle className="font-medium">Pro</CardTitle>
              <span className="my-3 block text-2xl font-semibold">
                $19 / mo
              </span>
              <CardDescription className="text-sm">Per editor</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <hr className="border-dashed" />
              <ul className="list-outside space-y-3 text-sm">
                {[
                  'Everything in Free Plan',
                  '5GB Cloud Storage',
                  'Email and Chat Support',
                  'Access to Community Forum',
                  'Single User Access',
                  'Access to Basic Templates',
                  'Mobile App Access',
                  '1 Custom Report Per Month',
                  'Monthly Product Updates',
                  'Standard Security Features',
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check className="size-3" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>

            {/* mt-auto eklendi, buton hep en altta kalacak */}
            <CardFooter className="mt-auto">
              <Button asChild className="w-full">
                <Link to="/">Get Started</Link>
              </Button>
            </CardFooter>
          </Card>

          {/* STARTUP CARD */}
          <Card className="flex h-full flex-col">
            <CardHeader>
              <CardTitle className="font-medium">Startup</CardTitle>
              <span className="my-3 block text-2xl font-semibold">
                $29 / mo
              </span>
              <CardDescription className="text-sm">Per editor</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <hr className="border-dashed" />
              <ul className="list-outside space-y-3 text-sm">
                {[
                  'Everything in Pro Plan',
                  '5GB Cloud Storage',
                  'Email and Chat Support',
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check className="size-3" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter className="mt-auto">
              <Button asChild variant="outline" className="w-full">
                <Link to="/">Get Started</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  )
}
