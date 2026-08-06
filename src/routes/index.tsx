import { createFileRoute } from '@tanstack/react-router'
import { Navbar } from '#/features/landing-page/components/navbar'
import { HeroSection } from '#/features/landing-page/components/hero'
import { Features } from '#/features/landing-page/components/features'
import { FeaturesSection } from '#/features/landing-page/components/feature2'
import { Pricing } from '#/features/landing-page/components/pricing'
import { FAQs } from '#/features/landing-page/components/faqs'
import { Footer } from '#/features/landing-page/components/footer'
import { getSession } from '#/lib/auth.functions'
import { redirect } from '@tanstack/react-router'
import { PAGINATION } from '#/lib/pagination'
import { Comparator } from '#/features/landing-page/components/comparator'

export const Route = createFileRoute('/')({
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
  component: App,
})

function App() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <Features />
      <FeaturesSection />
      <Pricing />
      <Comparator />
      <FAQs />
      <Footer />
    </>
  )
}
