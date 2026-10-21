import { useTransition } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  IconChevronDown,
  IconCreditCard,
  IconLogout,
  IconUser,
  IconSparkles,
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

export function fallbackAvatar(name: string) {
  return `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(name)}`
}

/** Last-resort fallback for when even the avatar URL fails to load. */
export function initials(name: string) {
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

export function NavUser({
  user,
  ...props
}: React.ComponentProps<typeof SidebarFooter> & { user: User }) {
  const navigate = useNavigate()
  const [isPending, startTransition] = useTransition()
  // Only the label is read here; `ModeToggle` switches through the same hook.
  const { nextTheme } = useModeToggle()
  const avatarSrc = user.image || fallbackAvatar(user.name)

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
                <DropdownMenuLabel className="text-center truncate">
                  {user.email}
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {/* Deliberately inert — `/account` and `/billing` have no route
                    files yet, so there is nothing honest to point them at. */}

                <DropdownMenuItem
                  className="bg-primary"
                  render={
                    <Link to="/billing">
                      <IconSparkles />
                      <span>Upgrage Plan</span>
                    </Link>
                  }
                />

                <DropdownMenuItem
                  render={
                    <Link to="/settings/user">
                      <IconUser />
                      <span>Account</span>
                    </Link>
                  }
                />
                <DropdownMenuItem
                  render={
                    <Link to="/settings/price">
                      <IconCreditCard />
                      <span>Billing</span>
                    </Link>
                  }
                ></DropdownMenuItem>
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
                  // `ModeToggle` renders a real <button>; Base UI's Menu.Item
                  // assumes the opposite (`nativeButton` defaults to false) and
                  // warns in dev about the duplicated button semantics.
                  nativeButton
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
