import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '#/components/ui/sidebar'

import type { TablerIcon } from '@tabler/icons-react'

/**
 * Placeholder projects until the real ones come from the database. Shaped so
 * swapping in a query result later is a data change, not a markup change.
 */
export type DashboardProject = {
  id: string
  name: string
  icon: TablerIcon
  openTasks: number
}

/**
 * Presentational on purpose: the list arrives as a prop, so wiring this to a
 * TanStack Query result is a change in `AppSidebar`, not here.
 *
 * Labels and badges carry `group-data-[collapsible=icon]:hidden`, which is how
 * this group degrades to icons-only when the rail collapses — see the note on
 * `AppSidebar`.
 */
export function NavProjects({
  projects,
}: {
  projects: Array<DashboardProject>
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Projects</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {projects.map((project) => (
            <SidebarMenuItem key={project.id}>
              <SidebarMenuButton tooltip={project.name}>
                <project.icon />
                <span className="group-data-[collapsible=icon]:hidden">
                  {project.name}
                </span>
              </SidebarMenuButton>
              <SidebarMenuBadge className="group-data-[collapsible=icon]:hidden">
                {project.openTasks}
              </SidebarMenuBadge>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
