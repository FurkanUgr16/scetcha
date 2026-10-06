import { Link } from '@tanstack/react-router'
import {
  IconPalette,
  IconPencil,
  IconRocket,
  IconStack,
} from '@tabler/icons-react'

import { ScetchaLogo } from '#/components/logo/scetcha-logo'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarRail,
  useSidebar,
} from '#/components/ui/sidebar'
import { NavProjects } from '#/features/dashboard/components/nav-projects'
import { NavUser } from '#/features/dashboard/components/nav-user'

import type { DashboardProject } from '#/features/dashboard/components/nav-projects'
import type { User } from '#/lib/auth'

/**
 * Placeholder data until the real projects come from the database. Lives here
 * rather than in `NavProjects` so the shell stays the only place that knows
 * where dashboard data comes from — replace this array with a query result and
 * nothing below it changes.
 */
const projects: Array<DashboardProject> = [
  {
    id: 'prj_scetcha_web',
    name: 'Scetcha Web',
    icon: IconPalette,
    openTasks: 12,
  },
  { id: 'prj_sketchbook', name: 'Sketchbook', icon: IconPencil, openTasks: 8 },
  {
    id: 'prj_design_system',
    name: 'Design System',
    icon: IconStack,
    openTasks: 21,
  },
  { id: 'prj_launch', name: 'Launch Campaign', icon: IconRocket, openTasks: 3 },
]

/**
 * Composition root of the rail: brand header here, everything else delegated to
 * `NavProjects` and `NavUser`. Each child returns its own `SidebarGroup` /
 * `SidebarFooter`, so extracting them did not change the DOM `Sidebar` renders.
 *
 * Collapsed (`collapsible="icon"`) the rail keeps icons and the user avatar
 * only. Every text node carries `group-data-[collapsible=icon]:hidden`: the
 * `data-collapsible` attribute belongs to `Sidebar`, so CSS — not a
 * `useSidebar()` re-render swapping markup — does the hiding, which keeps SSR
 * and hydration on the same tree. `SidebarMenuButton`'s `tooltip` is what puts
 * the name back while collapsed.
 */
export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
  const { isMobile } = useSidebar()

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* `tooltip` as an object overrides `SidebarMenuButton`'s default
                `hidden` rule (it normally shows only while collapsed, because
                an expanded row already displays its own label). The mark wants
                its hint in both states, so only touch devices stay quiet — the
                closed tooltip renders nothing anyway (`TooltipPortal` mounts on
                open), so forcing `hidden: false` here cannot leak a bubble. */}
            <SidebarMenuButton
              size="lg"
              tooltip={{ children: 'Return to homepage', hidden: isMobile }}
              render={<Link to="/" />}
            >
              {/* The mark *and* the wordmark sit inside one `Link` to `/`, the
                  public landing page — the app shell owns `/dashboard` and the
                  sidebar does not repeat it as a nav item. Size lives on the
                  tile rather than on the svg: `ScetchaLogo` hardcodes its own
                  `className` (so a size class never lands) and
                  `SidebarMenuButton` squashes every descendant svg to `size-4`,
                  which the important `[&>svg]` wins against. `size-8` also
                  matches the 2rem the button collapses to, so the mark is never
                  clipped. */}
              <div className="flex size-8 shrink-0 items-center justify-center [&>svg]:size-7!">
                <ScetchaLogo width={28} height={32} />
              </div>
              <span className="truncate font-semibold group-data-[collapsible=icon]:hidden">
                Scetcha
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavProjects projects={projects} />
      </SidebarContent>

      <NavUser user={user} />

      <SidebarRail />
    </Sidebar>
  )
}
