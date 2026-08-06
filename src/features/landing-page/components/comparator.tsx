import { Card } from '@/components/ui/card'
import { Check, Minus, Sparkles } from 'lucide-react'

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/mo',
    credits: '200 Monthly Credits',
  },
  {
    name: 'Starter',
    price: '$24',
    period: '/mo',
    credits: '2,000 Monthly Credits',
  },
  {
    name: 'Pro',
    price: '$48',
    period: '/mo',
    credits: '4,000 Monthly Credits',
  },
]

type FeatureRow = {
  name: string
  free: string | boolean
  starter: string | boolean
  pro: string | boolean
  isHeader?: boolean
}

const comparisonData: FeatureRow[] = [
  // Section: Monthly Credits
  {
    name: 'Included Monthly Credits',
    free: '200 Credits',
    starter: '2,000 Credits',
    pro: '4,000 Credits',
  },

  // Section: Image Generation Estimates
  {
    name: 'ESTIMATED IMAGE GENERATIONS (1k / Default)',
    free: '',
    starter: '',
    pro: '',
    isHeader: true,
  },
  {
    name: 'Nano Banana Pro (~15 credits/img)',
    free: '~13 images',
    starter: '~133 images',
    pro: '~266 images',
  },
  {
    name: 'Grok Imagine (~5 credits/img)',
    free: '~40 images',
    starter: '~400 images',
    pro: '~800 images',
  },
  {
    name: 'Kling Image v3 (~3 credits/img)',
    free: '~66 images',
    starter: '~666 images',
    pro: '~1,333 images',
  },
  {
    name: 'GPT Image 2 (~21 credits/img)',
    free: '~9 images',
    starter: '~95 images',
    pro: '~190 images',
  },

  // Section: Video Generation Estimates (In Seconds)
  {
    name: 'ESTIMATED VIDEO GENERATION (720p / Duration in Sec)',
    free: '',
    starter: '',
    pro: '',
    isHeader: true,
  },
  {
    name: 'Wan v2.7 Video (10 credits/sec)',
    free: '20 sec',
    starter: '200 sec (~3.3 min)',
    pro: '400 sec (~6.6 min)',
  },
  {
    name: 'Veo 3.1 Lite (3 credits/sec)',
    free: '66 sec (~1.1 min)',
    starter: '666 sec (~11.1 min)',
    pro: '1,333 sec (~22.2 min)',
  },
  {
    name: 'Kling V3 Turbo Video (11 credits/sec)',
    free: '18 sec',
    starter: '181 sec (~3.0 min)',
    pro: '363 sec (~6.0 min)',
  },
  {
    name: 'Seedance 2.0 Fast (24 credits/sec)',
    free: '8 sec',
    starter: '83 sec (~1.3 min)',
    pro: '166 sec (~2.7 min)',
  },

  // Section: Platform Features
  {
    name: 'PLATFORM & WORKFLOW FEATURES',
    free: '',
    starter: '',
    pro: '',
    isHeader: true,
  },
  {
    name: 'Access All AI Models',
    free: true,
    starter: true,
    pro: true,
  },
  {
    name: '14 Days Free Trial',
    free: false,
    starter: true,
    pro: true,
  },
  {
    name: 'Additional Credit Top-ups',
    free: false,
    starter: true,
    pro: true,
  },
]

export function Comparator() {
  return (
    <section className="bg-background @container py-24">
      <div className="mx-auto max-w-4xl px-6">
        <div className="text-center">
          <h2 className="text-balance mt-4 text-4xl font-medium tracking-tight">
            Compare Plans & Production Capacity
          </h2>
        </div>

        <Card className="*:min-w-2xl mt-12 overflow-auto shadow-sm">
          {/* Header Row */}
          <div className="grid grid-cols-4 border-b bg-muted/30">
            <div className="p-4 flex items-end">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Models & Features
              </span>
            </div>
            {plans.map((plan) => (
              <div key={plan.name} className="border-l p-4 text-center">
                <p className="text-foreground font-medium">{plan.name}</p>
                <p className="mt-1">
                  <span className="text-2xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-xs">
                    {plan.period}
                  </span>
                </p>
                <span className="mt-2 inline-block rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  {plan.credits}
                </span>
              </div>
            ))}
          </div>

          {/* Comparison Rows */}
          {comparisonData.map((row, idx) => {
            if (row.isHeader) {
              return (
                <div
                  key={idx}
                  className="bg-muted/50 border-b px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  {row.name}
                </div>
              )
            }

            return (
              <div
                key={row.name}
                className="grid grid-cols-4 border-b last:border-b-0 hover:bg-muted/10 transition-colors"
              >
                <div className="text-foreground p-4 text-sm font-medium flex items-center">
                  {row.name}
                </div>
                {(['free', 'starter', 'pro'] as const).map((planKey) => {
                  const value = row[planKey]
                  return (
                    <div
                      key={planKey}
                      className="flex items-center justify-center border-l p-4 text-sm text-center"
                    >
                      {typeof value === 'boolean' ? (
                        value ? (
                          <Check className="text-primary size-4" />
                        ) : (
                          <Minus className="text-muted-foreground/40 size-4" />
                        )
                      ) : (
                        <span className="text-muted-foreground font-normal">
                          {value}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </Card>
      </div>
    </section>
  )
}
