import { useTransition } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  IconChevronDown,
  IconCreditCard,
  IconLogout,
  IconUser,
} from '@tabler/icons-react'

import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '#/components/ui/sidebar'
import { Spinner } from '#/components/ui/spinner'
import { toast } from '#/components/ui/toast'
import { authClient } from '#/lib/auth-client'
import { ModeToggle, useModeToggle } from '#/components/mode-toggle'

import type { User } from '#/lib/auth'

/**
 * Dicebear generates a deterministic avatar from the name, so the same user
 * always gets the same face. `encodeURIComponent` because names contain spaces
 * (and the occasional emoji) that would otherwise produce a malformed URL.
 */
function fallbackAvatar(name: string) {
  return `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(name)}`
}

/** Last-resort fallback for when even the avatar URL fails to load. */
function initials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  )
}

/**
 * Signed-in identity, pinned to the bottom of the rail; the row opens the
 * account menu. `user` is the same object `/_dashboard`'s `beforeLoad` already
 * put in route context, so no extra request.
 *
 * Name, email and chevron hide when the rail collapses and the avatar is all
 * that is left — see the note on `AppSidebar`. `aria-label` carries the
 * accessible name in that state, because a `display: none` child contributes
 * nothing to it.
 *
 * The theme switch is the last row of the menu, under "Log out", and it is the
 * `ModeToggle` itself rendered *as* the menu item (Base UI's `render` prop), so
 * the row keeps `DropdownMenuItem`'s highlight, sizing and type while the button
 * keeps the switching. `h-auto` is what lets the item's `py-2` set the height —
 * `Button`'s own `h-10` has no counterpart in the item's classes and would
 * otherwise make this row taller than its siblings. The label is `nextTheme`
 * ("Light mode" while the app is dark, "Dark mode" while it is light): the row
 * promises what the click does, not what is stored.
 */
export function NavUser({
  user,
  ...props
}: React.ComponentProps<typeof SidebarFooter> & { user: User }) {
  const navigate = useNavigate()
  const [isPending, startTransition] = useTransition()
  // Only the label is read here; `ModeToggle` switches through the same hook.
  const { nextTheme } = useModeToggle()
  const avatarSrc = user.image || fallbackAvatar(user.name)

  /**
   * Deleting the session is a server round-trip, so it runs in a transition:
   * `isPending` keeps the item visibly busy and un-clickable until it settles
   * (React keeps the transition open across the awaited promise).
   *
   * Navigation and error reporting hang off Better Auth's `fetchOptions` hooks
   * rather than the resolved value, so they fire the moment `/sign-out`
   * answers: success replaces `/dashboard` in history (Back should not return to
   * a page the user just left), failure says why. `callbackURL` is for the
   * social case — when the session came from Google, Better Auth asks that
   * provider to end the session and come back here instead.
   */
  const handleSignOut = () => {
    startTransition(async () => {
      await authClient.signOut({
        callbackURL: '/login',
        fetchOptions: {
          onSuccess: async () => {
            await navigate({ to: '/login', replace: true })
          },
          onError: ({ error }) => {
            toast.add({
              title: 'Could not sign out',
              description: error.message || 'Please try again.',
              type: 'error',
            })
          },
        },
      })
    })
  }

  return (
    <SidebarFooter {...props}>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<SidebarMenuButton size="lg" aria-label="Account menu" />}
            >
              {/* No size override needed: `size="lg"` already drops the icon
                  state padding to zero, so the avatar fills the 2rem button. */}
              <Avatar>
                <AvatarImage src={avatarSrc} alt={user.name} />
                <AvatarFallback>{initials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">{user.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {user.email}
                </span>
              </div>
              <IconChevronDown className="group-data-[collapsible=icon]:hidden" />
            </DropdownMenuTrigger>

            {/* `side="right"` follows the rail's own tooltip direction; Base UI
                flips it when the viewport runs out of room. */}
            <DropdownMenuContent side="right" align="end" sideOffset={8}>
              <DropdownMenuGroup>
                {/* `DropdownMenuLabel` is a `Menu.GroupLabel`, so Base UI
                    requires a surrounding `Menu.Group` — it throws without one.
                    No `inset`: that adds `pl-9.5` to line the text up past an
                    icon column this label has no icon for, which pushed the
                    email to the right; `text-center` centers it in the popup. */}
                <DropdownMenuLabel className="text-center">
                  {user.email}
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {/* Deliberately inert — `/account` and `/billing` have no route
                    files yet, so there is nothing honest to point them at. */}
                <DropdownMenuItem>
                  <IconUser />
                  <span>Account</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <IconCreditCard />
                  <span>Billing</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant="destructive"
                  disabled={isPending}
                  onClick={handleSignOut}
                >
                  {isPending ? (
                    <Spinner className="size-3.5" />
                  ) : (
                    <IconLogout />
                  )}
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {/* Own group, not a member of the destructive one above: same
                    rhythm as the separators between the other groups. The menu
                    closes on click (Base UI's default), which is what you want
                    from a switch that repaints the whole app. */}
                <DropdownMenuItem
                  render={
                    <ModeToggle
                      label={nextTheme === 'dark' ? 'Dark mode' : 'Light mode'}
                      className="h-auto w-full justify-start hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent"
                    />
                  }
                />
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  )
}
