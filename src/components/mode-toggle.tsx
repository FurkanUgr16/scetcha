import { IconBrightness } from '@tabler/icons-react'

import { Button } from '#/components/ui/button'
import { useTheme } from '#/components/theme-provider'

/**
 * `lib.dom` types `startViewTransition` as always present, but Safari ships no
 * implementation — the guard is a real runtime check, so the optional override
 * here is what keeps it honest (and keeps `no-unnecessary-condition` from
 * reading it as dead code).
 */
type ViewTransitionDocument = Omit<Document, 'startViewTransition'> & {
  startViewTransition?: (callback: () => void) => unknown
}

const switchThemeWithTransition = (
  setTheme: (t: 'light' | 'dark') => void,
  next: 'light' | 'dark',
) => {
  const doc = document as ViewTransitionDocument
  if (!doc.startViewTransition) {
    setTheme(next)
    return
  }
  doc.startViewTransition(() => setTheme(next))
}

export function ModeToggle({
  size = 'default',
  ...props
}: React.ComponentProps<typeof Button>) {
  const { setTheme, theme } = useTheme()

  const handleToggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    switchThemeWithTransition(setTheme, next)
  }

  return (
    <Button
      variant="ghost"
      size={size}
      aria-label={
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      }
      {...props}
      onClick={handleToggle}
    >
      {/* One glyph for both themes, so the accessible name above is what
          carries the state. No size class: `Button` sizes its own icons
          (`[&_svg:not([class*='size-'])]:size-3.5`). */}
      <IconBrightness />
    </Button>
  )
}
