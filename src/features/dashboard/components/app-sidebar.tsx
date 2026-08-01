import * as React from 'react'
import { NavProjects } from './nav-projects'
import { NavUser } from './nav-user'
import { NavSecondary } from './nav-secondary'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import { Link } from '@tanstack/react-router'
import type { UserProps } from '#/lib/types/types'
import type { Project } from '#/generated/prisma/client'
import { ScetchaLogo } from '#/components/logo/scetcha-logo'

type AppSidebarProps = UserProps & {
  projects: Project[]
} & React.ComponentProps<typeof Sidebar>

export function AppSidebar({ user, projects, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenuItem>
          <SidebarMenuButton size={'lg'} asChild>
            <Link to="/">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg">
                <ScetchaLogo style={{ width: 24, height: 27 }} />
              </div>
              <h1 className="font-semibold text-lg ">Scetcha</h1>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarHeader>

      <SidebarContent>
        <NavProjects projects={projects} />
        <NavSecondary className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
