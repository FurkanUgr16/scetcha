import * as React from 'react'
import { BugOff, type LucideIcon } from 'lucide-react'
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
import { Link, linkOptions } from '@tanstack/react-router'
import { type UserProps } from '#/lib/types/types'
import type { Project } from '#/generated/prisma/client'

type DataProps = {
  items: Array<{
    title: string
    to: string
    icon: LucideIcon
  }>
}
// This is sample data.
const data: DataProps['items'] = linkOptions([
  {
    title: 'Report Bug',
    icon: BugOff,
    to: '/bugreport',
  },
])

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
                <img src="/logo.png" alt="logo" width={24} height={24} />
              </div>
              <h1 className="font-semibold text-lg text-left">Scetcha</h1>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarHeader>

      <SidebarContent>
        <NavProjects projects={projects} />
        <NavSecondary items={data} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
