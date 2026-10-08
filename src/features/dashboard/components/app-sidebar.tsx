import { Link } from '@tanstack/react-router'
import { IconPlus } from '@tabler/icons-react'

import { ScetchaLogo } from '#/components/logo/scetcha-logo'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '#/components/ui/sidebar'
import { Spinner } from '#/components/ui/spinner'
import { NavProjects } from '#/features/dashboard/components/nav-projects'
import { NavUser } from '#/features/dashboard/components/nav-user'
import {
  useCreateProject,
  useProjects,
} from '#/features/dashboard/project/hooks'

import type { User } from '#/lib/auth'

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
 *
 * The header is one row: brand on the left, `SidebarTrigger` on the right. The
 * rail is `collapsible="icon"` — 3rem of chrome with 0.5rem of padding — so two
 * 2rem controls can never sit side by side while collapsed; the row switches to
 * `flex-col` at that point and the toggle drops under the mark instead of
 * disappearing. That keeps the control reachable in both states, which is why it
 * lives here rather than in a header bar above the inset.
 *
 * This is also the only component that *reads* project data: the rail lives in
 * the `/_dashboard` layout, above every page, so one `useProjects` call here
 * serves the whole app and `NavProjects` only draws what it is handed. The
 * "New project" row follows that split — its mutation belongs with the list it
 * invalidates. Per-project actions do not: `ProjectActions` runs its own
 * optimistic mutation per row, because "which project is busy" is a fact about
 * one row and no other.
 */
export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
  const { isMobile, openMobile } = useSidebar()

  // `user.id` comes from the session `/_dashboard`'s `beforeLoad` already
  // resolved, and only partitions the cache key — `getProjectsServerFn` takes no
  // argument and re-reads the id from the cookie server-side.
  const { projects, isPending, error } = useProjects(user.id)

  // `useCreateProject` owns the invalidation + redirect; this row only supplies
  // the button and its pending state (`mut-loading-states`).
  const { mutate: createProject, isPending: isCreatingProject } =
    useCreateProject(user.id)

  return (
    <>
      {/* Below the `md` breakpoint `Sidebar` renders inside a Sheet, so when the
          sheet is closed there is no rail left to hold the toggle — the opener
          has to live outside it. Floating, because the inset has no header bar
          any more. Not rendered while the sheet is open: the popup is `z-50`
          and this is `z-40`, so the sheet would cover it anyway, and
          `isMobile`/`openMobile` are both false on the server, so the element
          appearing after mount cannot desync SSR from hydration. */}
      {isMobile && !openMobile ? (
        <SidebarTrigger className="fixed top-2 left-2 z-40 size-8 bg-sidebar ring-1 ring-sidebar-border hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent" />
      ) : null}

      <Sidebar variant="inset" collapsible="icon" {...props}>
        <SidebarHeader>
          <div className="flex w-full items-center justify-between gap-1 group-data-[collapsible=icon]:flex-col">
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
                  tooltip={{ children: 'Dashboard page', hidden: isMobile }}
                  render={<Link to="/dashboard" />}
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

            {/* `SidebarTrigger` is an `icon-sm` (2.25rem) `Button`; `size-8` is
                the 2rem the collapsed rail actually has room for, and it matches
                the logo tile next to it. Collapsed that 2rem is *exactly* the
                header's content box (`--sidebar-width-icon` 3rem − `p-2`), and
                the row is a flex *column* there — so `flex-shrink` cannot absorb
                a horizontal margin and `mx-*` alone would push the button past
                the rail's border. The width comes down to 1.75rem instead and
                `mx-auto` spends the difference on both sides. `ghost` paints
                `bg-muted` on hover, which is the *content* surface — the sidebar
                tokens replace it so the control reads as part of the rail. */}
            <SidebarTrigger className="size-8 shrink-0 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-7 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent" />
          </div>
        </SidebarHeader>

        <SidebarContent>
          <NavProjects
            userId={user.id}
            projects={projects}
            isPending={isPending}
            error={error}
          />

          {/* Its own `SidebarGroup`, *below* the list rather than inside it: this
            is an action, not a project, and `NavProjects` picks a single state
            (skeleton / error / empty / rows) that a button would corrupt. Last
            in the section also means it sits straight under "No projects yet"
            and grows down as the list grows, instead of pushing the projects
            away from the `Projects` label. No label of its own — the `IconPlus`
            and the `tooltip` carry it while the rail is collapsed. */}
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  {/* Primary fill, mirroring `buttonVariants`' `default` variant so
                    this row and the button on `/dashboard` read as the same
                    affordance. `cn` merges the class string against
                    `sidebarMenuButtonVariants`, so every state that variant
                    paints has to be answered here or it bleeds through:
                    `hover:`/`active:` keep their own colour group, which is why
                    the text colour is restated for each — otherwise a
                    `hover:bg-sidebar-accent` / dark-text pair lands on top of an
                    orange fill. Both tokens flip with the theme in `styles.css`,
                    and `disabled:opacity-50` from the base survives, so the
                    pending row still dims. Deliberately classes on
                    `SidebarMenuButton` rather than the `Button` component: only
                    this variant collapses to the rail's icon-sized square
                    (`group-data-[collapsible=icon]:size-8!`), and
                    `ring-ring/30` replaces the sidebar ring, which is invisible
                    against a filled button. */}
                  <SidebarMenuButton
                    tooltip="New project"
                    disabled={isCreatingProject}
                    onClick={() => createProject()}
                    className="bg-primary text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground active:bg-primary/70 active:text-primary-foreground focus-visible:ring-ring/30"
                  >
                    {isCreatingProject ? <Spinner /> : <IconPlus />}
                    <span className="group-data-[collapsible=icon]:hidden">
                      {isCreatingProject ? 'Creating…' : 'Create project'}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <NavUser user={user} />

        <SidebarRail />
      </Sidebar>
    </>
  )
}
