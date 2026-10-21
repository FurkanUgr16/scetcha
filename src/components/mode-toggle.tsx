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

/**
 * The theme switch itself, so every surface that offers one (the icon button
 * below, the row in `NavUser`'s account menu) cycles the same way and reads the
 * same state.
 *
 * `nextTheme` is deliberately two-valued even though `Theme` is three: the
 * stored preference may still be `'system'`, and the first click pins it to a
 * real theme rather than cycling through a mode nobody picked. Anything shown
 * to the user (label, `aria-label`) describes `nextTheme` — what the click is
 * about to do, not what is stored.
 */
export function useModeToggle() {
  const { setTheme, theme } = useTheme()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  const toggleTheme = () => switchThemeWithTransition(setTheme, nextTheme)

  return { theme, nextTheme, toggleTheme }
}

export function ModeToggle({
  size = 'default',
  label,
  onClick,
  ...props
}: React.ComponentProps<typeof Button> & {
  /**
   * Text next to the icon, for the surfaces where an icon alone is too quiet —
   * the account menu row reads "Dark mode" / "Light mode". Opt-in so the
   * icon-only usages (`size="icon-*"`) stay square.
   */
  label?: string
}) {
  const { theme, toggleTheme } = useModeToggle()

  // Only the icon-only button needs an explicit name: once `label` is on screen,
  // an `aria-label` carrying different words would violate "label in name"
  // (WCAG 2.5.3) — the accessible name has to contain the text you can see.
  const ariaLabel = label
    ? undefined
    : theme === 'dark'
      ? 'Switch to light theme'
      : 'Switch to dark theme'

  return (
    <Button
      variant="ghost"
      size={size}
      aria-label={ariaLabel}
      {...props}
      onClick={(event) => {
        // Chained, not replaced: `DropdownMenuItem` renders this button through
        // Base UI's `render` prop and passes its own select/dismiss handler in
        // as `onClick`, so shadowing it would toggle the theme and leave the
        // menu open. The switch runs first, the menu closes over the result.
        toggleTheme()
        onClick?.(event)
      }}
    >
      {/* One glyph for both themes, so the name carries the state. No size
          class: `Button` sizes its own icons
          (`[&_svg:not([class*='size-'])]:size-3.5`), and it is already an
          `inline-flex` + `gap` row, so the label sits beside it unwrapped. */}
      <IconBrightness />
      {label ? <span>{label}</span> : null}
    </Button>
  )
}
