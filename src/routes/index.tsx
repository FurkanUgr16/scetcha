import { createFileRoute, redirect } from '@tanstack/react-router'

import { Navbar } from '#/features/landing-page/components/navbar'
import { HeroSection } from '#/features/landing-page/components/home'
import { getSession } from '#/lib/auth.functions'
import { PAGINATION } from '#/features/dashboard/project/params'

/**
 * Public landing page. No loader on purpose: the hero and the navbar CTAs are
 * static, so the page renders without touching the database. (The scaffold
 * version read the session in `beforeLoad` to swap its own CTA — see
 * `git show HEAD:src/routes/index.tsx` — and the CTAs now live in
 * `#/features/landing-page`, which does not take a session yet.)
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
      {/* Owns the <header>, and `position: fixed` — so it sits outside <main>
          and out of the page flow. */}
      <Navbar />
      {/* Only the page-level landmark; the hero brings its own spacing
          (`pt-24 md:pt-36` clears the fixed navbar) and clipping. */}
      <main>
        <HeroSection />
      </main>
    </>
  )
}
