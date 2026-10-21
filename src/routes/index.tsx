import { createFileRoute, redirect } from '@tanstack/react-router'

import { Navbar } from '#/features/landing-page/components/navbar'
import { HeroSection } from '#/features/landing-page/components/home'
import { Features } from '#/features/landing-page/components/features'
import { FeaturesListSection } from '#/features/landing-page/components/feature-list'
import { Pricing } from '#/features/billing/components/pricing-card'
import { FAQs } from '#/features/landing-page/components/faqs'
import { Footer } from '#/features/landing-page/components/footer'
import { getSession } from '#/lib/auth.functions'
import { PAGINATION } from '#/features/dashboard/project/params'

/**
 * Public landing page. No loader and no session read in `beforeLoad` on purpose:
 * the hero and the navbar CTAs are static, so the page renders without touching
 * the database or Better Auth.
 *
 * A guard here is also how an anonymous visitor ends up somewhere else without
 * clicking anything: `#/components/global-error` calls `router.invalidate()`
 * when it renders, which re-runs every `beforeLoad` of the current match — so a
 * redirect thrown from this route fires on a scroll-linked re-render that hits
 * the error boundary, not on a navigation the user asked for.
 */
export const Route = createFileRoute('/')({
  component: Home,
  beforeLoad: async () => {
    const session = await getSession()

    if (session)
      throw redirect({
        to: '/dashboard',
        search: {
          page: PAGINATION.DEFAULT_PAGE,
          pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
          search: '',
        },
      })
  },
})

function Home() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <Features />
      <FeaturesListSection />
      <Pricing />
      <FAQs />
      <Footer />
    </>
  )
}
