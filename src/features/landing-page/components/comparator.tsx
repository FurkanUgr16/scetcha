import { useState } from 'react'
import { Button } from '@/components/ui/button'

type Plan = {
  slug: 'free' | 'starter' | 'pro'
  name: string
  credits: number
  popular?: boolean
}

const PLANS: Plan[] = [
  { slug: 'free', name: 'Free', credits: 200 },
  { slug: 'starter', name: 'Starter', credits: 2000, popular: true },
  { slug: 'pro', name: 'Pro', credits: 4000 },
]

type ImageModel = {
  name: string
  provider: string
  creditsPerImage: number
}

// baseConst * 100 at 1k resolution / default quality, from calculateImageCredits
const IMAGE_MODELS: ImageModel[] = [
  { name: 'Kling Image v3', provider: 'Kling', creditsPerImage: 3 },
  { name: 'Nano Banana 2', provider: 'Google', creditsPerImage: 8 },
  { name: 'Nano Banana Pro', provider: 'Google', creditsPerImage: 15 },
  { name: 'GPT Image 2', provider: 'OpenAI', creditsPerImage: 21 },
]

type VideoModel = {
  name: string
  provider: string
  creditsPerSecond: number
}

// baseConst * 100 * resolutionCost at 720p / no audio, from calculateVideoCredits
const VIDEO_MODELS: VideoModel[] = [
  { name: 'Veo 3.1 Lite', provider: 'Google', creditsPerSecond: 3 },
  { name: 'Wan v2.7', provider: 'Alibaba', creditsPerSecond: 10 },
  { name: 'Kling V3 Turbo', provider: 'Kling', creditsPerSecond: 11 },
  { name: 'Seedance 2.0 (Fast)', provider: 'Bytedance', creditsPerSecond: 24 },
]

function formatImages(credits: number, perUnit: number) {
  const count = Math.floor(credits / perUnit)
  return `~${count.toLocaleString('en-US')}`
}

function formatSeconds(credits: number, perSecond: number) {
  const seconds = Math.floor(credits / perSecond)
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  const remaining = seconds % 60
  return `${seconds}s (~${minutes}m ${remaining}s)`
}

export function Comparator() {
  const [mode, setMode] = useState<'image' | 'video'>('image')
  const rows =
    mode === 'image'
      ? IMAGE_MODELS.map((m) => ({
          name: m.name,
          provider: m.provider,
          values: PLANS.map((p) => formatImages(p.credits, m.creditsPerImage)),
          unit: 'images',
        }))
      : VIDEO_MODELS.map((m) => ({
          name: m.name,
          provider: m.provider,
          values: PLANS.map((p) =>
            formatSeconds(p.credits, m.creditsPerSecond),
          ),
          unit: 'of video',
        }))

  return (
    <section id="comparator" className="py-16 md:py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="max-w-2xl">
          <h2 className="text-muted-foreground text-balance text-4xl font-medium tracking-tight">
            <span className="text-foreground">
              See what each plan actually gets you.
            </span>{' '}
            <br /> Estimated output per model, based on your monthly credits.
          </h2>
        </div>

        {/* Mode switch */}
        <div className="border-border bg-muted/30 mt-8 inline-flex rounded-full border p-1 md:mt-12">
          <Button
            type="button"
            size="sm"
            variant={mode === 'image' ? 'default' : 'ghost'}
            className="rounded-full"
            onClick={() => setMode('image')}
          >
            Image models
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'video' ? 'default' : 'ghost'}
            className="rounded-full"
            onClick={() => setMode('video')}
          >
            Video models
          </Button>
        </div>

        {/* Table */}
        <div className="border-border mt-6 overflow-x-auto rounded-2xl border">
          <div className="min-w-[640px]">
            {/* Plan header row */}
            <div className="grid grid-cols-[1fr_repeat(3,minmax(100px,1fr))] border-b">
              <div className="p-4" />
              {PLANS.map((plan) => (
                <div
                  key={plan.slug}
                  className={
                    plan.popular
                      ? 'bg-card border-l p-4 text-center'
                      : 'border-l p-4 text-center'
                  }
                >
                  <p className="text-foreground text-sm font-medium">
                    {plan.name}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {plan.credits.toLocaleString('en-US')} credits/mo
                  </p>
                </div>
              ))}
            </div>

            {/* Model rows */}
            {rows.map((row, i) => (
              <div
                key={row.name}
                className={
                  i !== rows.length - 1
                    ? 'border-border/70 grid grid-cols-[1fr_repeat(3,minmax(100px,1fr))] border-b border-dashed'
                    : 'grid grid-cols-[1fr_repeat(3,minmax(100px,1fr))]'
                }
              >
                <div className="p-4">
                  <p className="text-foreground text-sm font-medium">
                    {row.name}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {row.provider}
                  </p>
                </div>
                {row.values.map((value, planIndex) => (
                  <div
                    key={planIndex}
                    className={
                      PLANS[planIndex].popular
                        ? 'bg-card flex items-center justify-center border-l p-4 text-center'
                        : 'flex items-center justify-center border-l p-4 text-center'
                    }
                  >
                    <span className="text-muted-foreground text-sm">
                      {value}
                      <span className="ml-1 text-xs">{row.unit}</span>
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <p className="text-muted-foreground mt-4 text-sm">
          Estimates based on default settings (1K resolution for images, 720p
          without audio for video). Actual output may vary by model settings
          such as resolution, quality, and audio.
        </p>
      </div>
    </section>
  )
}
