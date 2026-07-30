import { createFileRoute } from '@tanstack/react-router'
import { Navbar } from '#/features/landing-page/components/navbar'
import { HeroSection } from '#/features/landing-page/components/hero'
import { Features } from '#/features/landing-page/components/features'
import { Pricing } from '#/features/landing-page/components/pricing'
import { FAQs } from '#/features/landing-page/components/faqs'
import { Footer } from '#/features/landing-page/components/footer'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <Features />
      <Pricing />
      <FAQs />
      <Footer />
    </>
  )
}
