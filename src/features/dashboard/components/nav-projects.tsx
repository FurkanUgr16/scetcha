import { IconAlertTriangle, IconFolder } from '@tabler/icons-react'
import { Link, useMatchRoute } from '@tanstack/react-router'
import { Skeleton } from '#/components/ui/skeleton'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '#/components/ui/sidebar'
import { ProjectActions } from '#/features/dashboard/components/project-actions'

import type { Project } from '#/db/schema'

function ProjectRow({ project }: { project: Project }) {
  const matchRoute = useMatchRoute()

  const isActive = !!matchRoute({
    to: '/dashboard/project/$projectId',
    params: { projectId: project.id },
  })

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={project.name}
        render={
          <Link
            to="/dashboard/project/$projectId"
            params={{ projectId: project.id }}
          />
        }
      >
        <IconFolder />
        <span className="group-data-[collapsible=icon]:hidden">
          {project.name}
        </span>
      </SidebarMenuButton>
      <ProjectActions project={project} />
    </SidebarMenuItem>
  )
}

function ProjectRowSkeleton() {
  return (
    <SidebarMenuItem>
      {/* Mirrors `SidebarMenuButton`'s own box (h-8, gap-2, px-2, size-3.5 icon)
          so the list does not jump when the real rows land. */}
      <div className="flex h-8 items-center gap-2 px-2">
        <Skeleton className="size-3.5 shrink-0" />
        {/* Same collapse rule as the real label, so the rail stays icon-only. */}
        <Skeleton className="h-4 flex-1 group-data-[collapsible=icon]:hidden" />
      </div>
    </SidebarMenuItem>
  )
}

function ProjectErrorRow() {
  const text = "Couldn't load projects"

  return (
    <SidebarMenuItem>
      <SidebarMenuButton tooltip={text} disabled>
        <IconAlertTriangle />
        <span className="truncate group-data-[collapsible=icon]:hidden">
          {text}
        </span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function ProjectEmptyRow() {
  return (
    <p className="px-2 py-1.5 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
      No projects yet
    </p>
  )
}

export function NavProjects({
  projects,
  isPending,
  error,
}: {
  projects: Array<Project>
  isPending: boolean
  error: Error | null
}) {
  const hasProjects = projects.length > 0
  const showSkeleton = isPending && !hasProjects
  const showError = !hasProjects && error !== null
  const showEmpty = !hasProjects && !showSkeleton && !showError

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Projects</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {showSkeleton && (
            <>
              <ProjectRowSkeleton />
              <ProjectRowSkeleton />
              <ProjectRowSkeleton />
            </>
          )}
          {showError && <ProjectErrorRow />}
          {showEmpty && <ProjectEmptyRow />}
          {projects.map((project) => (
            <ProjectRow key={project.id} project={project} />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
