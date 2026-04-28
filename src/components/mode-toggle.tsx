import { MoonIcon, SunMediumIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

import { useTheme } from '@/components/theme-provider'

const switchThemeWithTransition = (
  setTheme: (t: 'light' | 'dark') => void,
  next: 'light' | 'dark',
) => {
  if (!document.startViewTransition) {
    setTheme(next)
    return
  }
  document.startViewTransition(() => setTheme(next))
}

export function ModeToggle() {
  const { setTheme, theme } = useTheme()

  const handleToggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    switchThemeWithTransition(setTheme, next)
  }

  return (
    <Button
      variant="outline"
      size="icon-sm"
      aria-label="Theme Toggle"
      onClick={handleToggle}
    >
      <MoonIcon className="hidden [html.dark_&]:block size-4" />
      <SunMediumIcon className="hidden [html.light_&]:block size-4" />
    </Button>
  )
}
