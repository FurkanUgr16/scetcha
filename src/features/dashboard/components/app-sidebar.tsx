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
  useGetProjects,
} from '#/features/dashboard/project/hooks/use-projects'

import type { User } from '#/lib/auth'
import { PAGINATION } from '../project/params'

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
  const { isMobile, openMobile } = useSidebar()

  const { data: projects, isPending, error } = useGetProjects()

  const { mutate: createProject, isPending: isCreatingProject } =
    useCreateProject()

  return (
    <>
      {isMobile && !openMobile ? (
        <SidebarTrigger className="fixed top-2 left-2 z-40 size-8 bg-sidebar ring-1 ring-sidebar-border hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent" />
      ) : null}

      <Sidebar variant="inset" collapsible="icon" {...props}>
        <SidebarHeader>
          <div className="flex w-full items-center justify-between gap-1 group-data-[collapsible=icon]:flex-col">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  tooltip={{ children: 'Dashboard page', hidden: isMobile }}
                  render={
                    <Link
                      to="/dashboard"
                      search={{
                        page: PAGINATION.DEFAULT_PAGE,
                        pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
                        search: '',
                      }}
                    />
                  }
                >
                  <div className="flex size-8 shrink-0 items-center justify-center [&>svg]:size-7!">
                    <ScetchaLogo width={28} height={32} />
                  </div>
                  <span className="truncate font-semibold group-data-[collapsible=icon]:hidden">
                    Scetcha
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>

            <SidebarTrigger className="size-8 shrink-0 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-7 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent" />
          </div>
        </SidebarHeader>

        <SidebarContent>
          <NavProjects
            projects={projects}
            isPending={isPending}
            error={error}
          />

          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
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
