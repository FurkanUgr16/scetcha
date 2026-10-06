import { Link } from '@tanstack/react-router'
import { IconChevronRight } from '@tabler/icons-react'

import { buttonVariants } from '#/components/ui/button'

/**
 * Landing page body: the hero and the partner-logo strip.
 *
 * The route owns the page chrome — `<Navbar />` and the single `<main>` live in
 * `src/routes/index.tsx` — so this renders bare `<section>`s. `pt-24 md:pt-36`
 * is what clears the fixed navbar; don't move it onto a wrapper here.
 */
export function HeroSection() {
  return (
    <>
      {/* `overflow-hidden` clips the screenshot frame's `max-sm:-mr-56` bleed —
          without it the hero causes horizontal scroll below `sm`. */}
      <section className="overflow-hidden">
        <div className="relative pt-24 md:pt-36">
          <div className="mx-auto max-w-7xl">
            <div className="px-6 text-center sm:mx-auto lg:mr-auto lg:mt-0">
              <div className="mx-auto flex w-fit items-center gap-3 rounded-full p-1 pl-4 transition-colors duration-300">
                <span className="text-sm font-medium">Now Live:</span>
                <span className="text-muted-foreground text-sm">
                  Multi-model AI workflows for image & video creation
                </span>
              </div>

              <h1 className="mx-auto mt-8 max-w-4xl text-balance text-5xl font-medium tracking-tight md:text-6xl lg:mt-12 xl:text-7xl">
                The Visual Workspace for AI Content Creation.
              </h1>
              <p className="text-muted-foreground mx-auto mt-4 max-w-2xl text-balance md:text-lg">
                Create complex AI pipelines by connecting the best image and
                video models on a node-based canvas. Automate repetitive
                creative work and reuse every workflow.
              </p>

              <div className="mt-6 flex flex-col items-center justify-center gap-2 md:flex-row">
                <Link to="/signup" className={buttonVariants()}>
                  Create Your First Workflow
                </Link>
              </div>
            </div>

            <div className="relative mt-8 overflow-hidden p-6 max-sm:-mr-56 sm:mt-16">
              <div className="rounded-4xl mask-t-from-25% mask-t-to-65% bg-linear-to-b absolute inset-0 border to-zinc-600" />
              <div className="bg-background ring-foreground/6.5 before:mask-radial-at-top-left before:mask-radial-from-65% before:mask-radial-[100%_60%] before:ring-foreground before:border-foreground/10 relative rounded-2xl p-2 shadow-xl shadow-black/50 ring before:absolute before:-inset-px before:z-10 before:size-56 before:rounded-tl-2xl before:border-l before:border-t">
                <div className="bg-foreground/2 z-1 absolute inset-0 rounded-2xl" />
                {/*
                  Screenshot of the canvas. Native `img` (no image loader): the
                  asset is a same-origin static file, and `w-full object-cover`
                  plus the 15/8 ratio (2700x1440) keeps the frame stable
                  before it loads.
                */}
                <img
                  src="/mail2.png"
                  alt="app screen"
                  width={2700}
                  height={1440}
                  loading="lazy"
                  decoding="async"
                  className="bg-background aspect-15/8 relative w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Logo cloud: the marks are commented out upstream until the partner
          set is settled, so the section is the hover affordance + spacing. */}
      <section className="bg-background pb-16 pt-6 md:pb-32">
        <div className="group relative m-auto max-w-5xl px-6">
          <div className="absolute inset-0 z-10 flex scale-95 items-center justify-center opacity-0 duration-500 group-hover:scale-100 group-hover:opacity-100">
            <Link
              to="/"
              className="block text-sm duration-150 hover:opacity-75"
            >
              See the network
              <IconChevronRight className="ml-1 inline-block size-3" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
