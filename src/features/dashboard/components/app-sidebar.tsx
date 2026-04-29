import * as React from 'react'
import { Frame, LifeBuoy, Map, PieChart, Send } from 'lucide-react'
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
import { type UserProps } from '#/lib/types/types'

// This is sample data.
const data = {
  projects: [
    {
      name: 'Design Engineering',
      url: '#',
      icon: Frame,
    },
    {
      name: 'Sales & Marketing',
      url: '#',
      icon: PieChart,
    },
    {
      name: 'Travel',
      url: '#',
      icon: Map,
    },
  ],
  navSecondary: [
    {
      title: 'Support',
      url: '#',
      icon: LifeBuoy,
    },
    {
      title: 'Feedback',
      url: '#',
      icon: Send,
    },
  ],
}

type AppSidebarProps = UserProps & React.ComponentProps<typeof Sidebar>

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenuItem>
          <SidebarMenuButton size={'lg'} asChild>
            <Link to="/">
              <div className="  flex aspect-square size-8 items-center justify-center rounded-lg">
                <img src="/logo.png" alt="logo" width={24} height={24} />
              </div>
              <h1 className="font-semibold text-lg text-left">Scetcha</h1>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarHeader>

      <SidebarContent>
        <NavProjects projects={data.projects} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
