import {
  IconActivity,
  IconAdjustmentsHorizontal,
  IconArrowBarToDown,
  IconArrowUp,
  IconBoxMultiple,
  IconChevronDown,
  IconCloud,
  IconCloudDownload,
  IconCpu,
  IconDeviceDesktopDown,
  IconDownload,
  IconGitBranch,
  IconMicrophone2,
  IconPhoto,
  IconPlayerPlay,
  IconPlus,
  IconSitemap,
  IconTypography,
  type Icon as TablerIcon,
} from '@tabler/icons-react'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'

const features = [
  { id: 'start-with-input', label: 'Start with an input' },
  { id: 'build-workflow', label: 'Build your workflow' },
  { id: 'run-pipeline', label: 'Run the pipeline' },
  { id: 'export-results', label: 'Export results' },
] as const

type FeatureId = (typeof features)[number]['id']

const featureHighlights: Record<
  FeatureId,
  { icon: TablerIcon; label: string }[]
> = {
  'start-with-input': [
    { icon: IconTypography, label: 'Text prompts' },
    { icon: IconPhoto, label: 'Image uploads' },
    { icon: IconAdjustmentsHorizontal, label: 'Adjustable parameters' },
  ],

  'build-workflow': [
    { icon: IconSitemap, label: 'Drag & drop nodes' },
    { icon: IconGitBranch, label: 'Connect AI models' },
    { icon: IconBoxMultiple, label: 'Infinite canvas' },
  ],

  'run-pipeline': [
    { icon: IconPlayerPlay, label: 'One-click execution' },
    { icon: IconActivity, label: 'Live progress' },
    { icon: IconCpu, label: 'Automatic processing' },
  ],

  'export-results': [
    { icon: IconDownload, label: 'High-quality exports' },
    { icon: IconPhoto, label: 'Images & videos' },
    { icon: IconCloud, label: 'Cloud rendering' },
  ],
}

function FeatureList({
  items,
}: {
  items: { icon: TablerIcon; label: string }[]
}) {
  return (
    <ul className="text-muted-foreground mt-8 divide-y *:flex *:items-center *:gap-3 *:py-3">
      {items.map(({ icon: Icon, label }) => (
        <li key={label}>
          <Icon className="size-4" />
          {label}
        </li>
      ))}
    </ul>
  )
}

export function FeaturesListSection() {
  const [activeId, setActiveId] = useState<FeatureId>('start-with-input')
  const sectionRefs = useRef<Partial<Record<FeatureId, HTMLDivElement | null>>>(
    {},
  )

  const scrollToFeature = (id: FeatureId) => {
    sectionRefs.current[id]?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
    setActiveId(id)
  }

  useEffect(() => {
    const sections = features
      .map((feature) => sectionRefs.current[feature.id])
      .filter((section): section is HTMLDivElement => section != null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        const nextId = visible[0]?.target.id as FeatureId | undefined
        if (nextId) setActiveId(nextId)
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.15, 0.35, 0.55, 0.75] },
    )

    sections.forEach((section) => observer.observe(section))

    return () => observer.disconnect()
  }, [])

  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-muted-foreground max-w-4xl text-balance text-4xl font-medium tracking-tight">
          <span className="text-foreground">How Scetcha works.</span> <br />{' '}
          From a simple prompt to a complete production pipeline in just a few
          visual steps.
        </h2>
        <div className="mt-16 grid gap-6 md:mt-32 lg:grid-cols-[auto_1fr]">
          <div className="sticky top-24 h-fit w-56 max-lg:hidden">
            <div className="text-muted-foreground text-sm">Product</div>
            <div className="-ml-4 mt-4 flex flex-col *:justify-start">
              {features.map((feature) => (
                <Button
                  key={feature.id}
                  type="button"
                  variant="ghost"
                  data-state={activeId === feature.id ? 'active' : undefined}
                  onClick={() => scrollToFeature(feature.id)}
                  className="not-data-[state=active]:text-muted-foreground hover:bg-transparent"
                >
                  {feature.label}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-16 md:gap-32">
            <div
              ref={(element) => {
                sectionRefs.current['start-with-input'] = element
              }}
              id="workflow-agents"
              className="grid scroll-mt-32 gap-6 sm:grid-cols-2 md:grid-cols-5 lg:gap-12"
            >
              <div className="flex flex-col justify-between pb-4 md:col-span-2">
                <div className="md:pr-6 lg:pr-0">
                  <h3 className="text-muted-foreground mb-6 text-sm font-medium">
                    Start with an input
                  </h3>
                  <p className="text-muted-foreground text-balance text-lg font-medium">
                    <span className="text-foreground">Start with an idea.</span>{' '}
                    Begin with a prompt, an image, or both. Every workflow
                    starts from the content you already have.
                  </p>
                </div>
                <FeatureList items={featureHighlights['start-with-input']} />
              </div>
              <div className="border-border/50 bg-foreground/2 relative flex aspect-square rounded-3xl border p-3 md:col-span-3">
                <div className="bg-linear-to-b aspect-76/59 relative m-auto max-w-sm rounded-2xl from-zinc-300 to-transparent p-px dark:from-zinc-700">
                  <img
                    src="/payments.png"
                    className="hidden rounded-[15px] dark:block"
                    alt="payments illustration dark"
                    width={1207}
                    height={929}
                  />
                </div>
              </div>
            </div>

            <div
              ref={(element) => {
                sectionRefs.current['build-workflow'] = element
              }}
              id="build-workflow"
              className="grid scroll-mt-32 gap-6 sm:grid-cols-2 md:grid-cols-5 lg:gap-12"
            >
              <div className="flex flex-col justify-between pb-4 md:col-span-2">
                <div className="md:pr-6 lg:pr-0">
                  <h3 className="text-muted-foreground mb-6 text-sm font-medium">
                    Build your workflow
                  </h3>
                  <p className="text-muted-foreground text-balance text-lg font-medium">
                    <span className="text-foreground">Design visually.</span>{' '}
                    Connect image generation, background removal, upscaling, and
                    video generation into one visual pipeline.
                  </p>
                </div>
                <FeatureList items={featureHighlights['build-workflow']} />
              </div>
              <div className="border-border/50 bg-foreground/2 relative flex aspect-square rounded-3xl border p-3 md:col-span-3">
                <AIInputIllustration />
              </div>
            </div>

            <div
              ref={(element) => {
                sectionRefs.current['run-pipeline'] = element
              }}
              id="run-pipeline"
              className="grid scroll-mt-32 gap-6 sm:grid-cols-2 md:grid-cols-5 lg:gap-12"
            >
              <div className="flex flex-col justify-between pb-4 md:col-span-2">
                <div className="md:pr-6 lg:pr-0">
                  <h3 className="text-muted-foreground mb-6 text-sm font-medium">
                    Run the pipeline
                  </h3>
                  <p className="text-muted-foreground text-balance text-lg font-medium">
                    <span className="text-foreground">
                      One click is enough.
                    </span>{' '}
                    Execute the entire workflow automatically while every node
                    processes the output from the previous step.
                  </p>
                </div>
                <FeatureList items={featureHighlights['run-pipeline']} />
              </div>
              <div className="border-border/50 bg-foreground/2 relative flex aspect-square rounded-3xl border p-3 md:col-span-3">
                <DynamicIslandIllustration />
              </div>
            </div>

            <div
              ref={(element) => {
                sectionRefs.current['export-results'] = element
              }}
              id="export-results"
              className="grid scroll-mt-32 gap-6 sm:grid-cols-2 md:grid-cols-5 lg:gap-12"
            >
              <div className="flex flex-col justify-between pb-4 md:col-span-2">
                <div className="md:pr-6 lg:pr-0">
                  <h3 className="text-muted-foreground mb-6 text-sm font-medium">
                    Export results
                  </h3>
                  <p className="text-muted-foreground text-balance text-lg font-medium">
                    <span className="text-foreground">Ready to share.</span>{' '}
                    Download production-ready images and videos generated from
                    your complete AI workflow.
                  </p>
                </div>
                <FeatureList items={featureHighlights['export-results']} />
              </div>
              <div className="border-border/50 relative flex aspect-square rounded-3xl border bg-zinc-100 p-3 md:col-span-3">
                <DownloadIllustration />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function DownloadIllustration() {
  return (
    <div className="z-1 absolute inset-0 m-auto size-fit scale-95">
      <Button
        variant="secondary"
        className="bg-background/25 inset-ring inset-ring-foreground/25 ml-1 backdrop-blur"
        size="sm"
      >
        <div>
          <IconArrowBarToDown className="opacity-75" />
          <span className="border-r pr-2">Download</span>
          <IconChevronDown className="opacity-50" />
        </div>
      </Button>

      <div className="shadow-black/6.5 ring-black/6.5 mt-3 min-w-52 rounded-2xl bg-white p-1 shadow-xl ring *:cursor-pointer">
        <div className="peer flex gap-2 rounded-xl px-3 py-1.5 hover:bg-black/5">
          <IconDeviceDesktopDown className="size-4 translate-y-0.5 text-black" />
          <div className="space-y-0.5">
            <div className="text-xs font-medium text-black">Computer</div>
            <div className="text-xs text-black/50">16.1MB left</div>
          </div>
        </div>

        <div className="not-peer-hover:bg-black/5 flex gap-2 rounded-xl px-3 py-1.5">
          <IconCloudDownload className="size-4 translate-y-0.5 text-black" />
          <div className="space-y-0.5">
            <div className="text-xs font-medium text-black">Cloud</div>
            <div className="text-xs text-black/50">Unlimited</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function AIInputIllustration() {
  return (
    <div
      aria-hidden
      className="z-1 absolute inset-8 m-auto h-fit max-w-sm scale-95"
    >
      <div className="bg-card ring-foreground/15 mt-auto h-fit rounded-3xl p-3 shadow-xl shadow-black/15 ring">
        <div className="text-muted-foreground p-2 pb-3 text-sm">
          Ask Tailark what you need...
        </div>
        <div className="flex justify-between gap-3">
          <div className="flex items-center gap-1">
            <div className="hover:bg-muted flex size-7 cursor-pointer rounded-full *:m-auto *:size-4">
              <IconPlus />
            </div>
            <div className="hover:bg-muted flex size-7 cursor-pointer rounded-full *:m-auto *:size-4">
              <IconMicrophone2 />
            </div>
          </div>

          <div className="bg-foreground text-background flex size-7 cursor-pointer rounded-full *:m-auto *:size-4 hover:brightness-110">
            <IconArrowUp />
          </div>
        </div>
      </div>
    </div>
  )
}

function DynamicIslandIllustration() {
  return (
    <div
      aria-hidden
      className="z-1 mask-b-from-background border-border/50 absolute inset-x-8 bottom-0 mx-auto mt-auto h-2/3 w-10/12 max-w-96 origin-bottom scale-95 rounded-t-[4rem] border px-4 pt-4"
    >
      <div className="bg-foreground/2 ring-foreground/10 h-full overflow-hidden rounded-t-[3rem] p-3 shadow-lg shadow-black/15 ring">
        <div className="relative">
          <div className="shadow-black/6.5 bg-card ring-foreground/10 relative rounded-[2.25rem] p-2 shadow-xl ring">
            <div className="flex gap-2">
              <div className="size-18 relative overflow-hidden rounded-[1.75rem] shadow-md before:absolute before:inset-0 before:rounded-[1.75rem] before:border before:border-black/20">
                <img
                  src="https://images.unsplash.com/photo-1782366951390-d6798e902db7?q=80&w=1015&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                  alt="Théo Balick"
                  width={136}
                  height={136}
                />
              </div>
              <div className="py-1 pr-4">
                <div className="text-sm font-medium">Théo Balick</div>
                <div className="mt-1.5 flex items-center gap-3">
                  <div>
                    <div className="text-foreground/50 text-xs">Expenses</div>
                    <div className="mt-0.5 text-sm font-semibold">$32.65k</div>
                  </div>
                  <div className="bg-border h-7 w-px" />
                  <div>
                    <div className="text-foreground/50 text-xs">Income</div>
                    <div className="mt-0.5 text-sm font-semibold">$2.65k</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
