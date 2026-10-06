import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { IconMenu, IconX } from '@tabler/icons-react'

import { ScetchaLogo } from '#/components/logo/scetcha-logo'
import { buttonVariants } from '#/components/ui/button'
import { cn } from '#/lib/utils'

/**
 * In-page anchors. They go through `hash` rather than `to` so TanStack Router
 * builds `/#features` and its scroll restoration owns the jump — `to="#features"`
 * is not a route path.
 */
const menuItems = [
  { name: 'Features', hash: 'features' },
  { name: 'Pricing', hash: 'pricing' },
]

/**
 * The same list is rendered twice — desktop (always visible) and mobile
 * (inside the collapsible panel) — with only the `ul` treatment differing.
 */
function MenuList({ className }: { className?: string }) {
  return (
    <ul className={className}>
      {menuItems.map((item) => (
        <li key={item.hash}>
          <Link
            to="/"
            hash={item.hash}
            className="text-muted-foreground hover:text-accent-foreground block duration-150"
          >
            {item.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export const Navbar = () => {
  const [menuState, setMenuState] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    // Run once so a reload further down the page paints the scrolled navbar.
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header>
      <nav
        data-state={menuState ? 'active' : 'closed'}
        className="fixed z-20 w-full px-2"
      >
        <div
          className={cn(
            'mx-auto mt-2 max-w-6xl px-6 transition-all duration-300 lg:px-12',
            isScrolled &&
              'bg-background/50 max-w-4xl rounded-2xl border backdrop-blur-lg lg:px-5',
          )}
        >
          <div className="relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
            <div className="flex w-full items-center justify-between lg:w-auto">
              <Link
                to="/"
                aria-label="home"
                className="flex items-center gap-2"
              >
                <ScetchaLogo width={30} height={34} />
                <span className="text-2xl font-semibold">Scetcha</span>
              </Link>

              <button
                type="button"
                onClick={() => setMenuState(!menuState)}
                aria-label={menuState ? 'Close Menu' : 'Open Menu'}
                aria-expanded={menuState}
                className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden"
              >
                <IconMenu className="in-data-[state=active]:rotate-180 in-data-[state=active]:scale-0 in-data-[state=active]:opacity-0 m-auto size-6 duration-200" />
                <IconX className="in-data-[state=active]:rotate-0 in-data-[state=active]:scale-100 in-data-[state=active]:opacity-100 absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-200" />
              </button>
            </div>

            <div className="absolute inset-0 m-auto hidden size-fit lg:block">
              <MenuList className="flex gap-8 text-sm" />
            </div>

            <div className="bg-background in-data-[state=active]:block lg:in-data-[state=active]:flex mb-6 hidden w-full flex-wrap items-center justify-end gap-8 rounded-3xl border p-6 shadow-2xl shadow-zinc-300/20 md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:items-center lg:gap-6 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none dark:lg:bg-transparent">
              <div className="lg:hidden">
                <MenuList className="flex flex-col gap-6 text-base" />
              </div>
              <div className="flex w-full flex-col gap-3 sm:flex-row sm:gap-3 md:w-fit">
                <Link
                  to="/signup"
                  className={cn(
                    buttonVariants({ size: 'lg' }),
                    isScrolled && 'lg:hidden',
                  )}
                >
                  Get Started
                </Link>
                <Link
                  to="/signup"
                  className={cn(
                    buttonVariants({ size: 'lg' }),
                    isScrolled ? 'lg:inline-flex' : 'hidden',
                  )}
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
