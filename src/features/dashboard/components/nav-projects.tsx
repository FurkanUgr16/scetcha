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

/**
 * One real project — and the row for the project you are reading stays
 * highlighted.
 *
 * The row is a real `<a>` (`nav-link-component`: cmd/ctrl-click, middle-click,
 * a valid `href`), and the router owns the active state — never compare
 * `useLocation().pathname` by hand (`nav-active-states`). `useMatchRoute()` is
 * called instead of `Link`'s `isActive` render prop because the highlight does
 * not live on the anchor: `sidebarMenuButtonVariants` styles `data-active`, and
 * `SidebarMenuButton` is what writes that attribute (its `isActive` → base-ui
 * `state` → `data-active`), so the state has to exist before that component
 * renders.
 *
 * Matching is the default *inclusive* kind, so a future
 * `/dashboard/project/$projectId/settings` keeps the same row lit; two rows can
 * never light at once because the ids are whole uuid segments, not prefixes of
 * each other.
 *
 * Every row still shares `IconFolder`: `project` has no `icon` column, and one
 * glyph for a list of the same entity is the honest reading of that — which row
 * you are on is carried by the highlight, the label, and the `tooltip` shown
 * while the rail is collapsed.
 *
 * The row's own `ProjectActions` control sits in `SidebarMenuItem` next to this
 * button, never inside it — an `<a>` cannot contain a `<button>`.
 */
function ProjectRow({ userId, project }: { userId: string; project: Project }) {
  const matchRoute = useMatchRoute()

  // `false` when the current URL is not this project — any other value is a
  // match record, hence the `!!`.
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
      <ProjectActions userId={userId} project={project} />
    </SidebarMenuItem>
  )
}

/**
 * Fixed widths, not `SidebarMenuSkeleton`: that component randomises its bar
 * width in a `useState` initialiser, so the server and the client disagree
 * during hydration and React logs a mismatch for this whole subtree.
 */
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

/**
 * Failure keeps an icon on purpose: the text carries
 * `group-data-[collapsible=icon]:hidden`, so a collapsed rail would show
 * nothing at all for a message the user needs to see.
 */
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

/**
 * Empty state is plain text — nothing to point at yet, so it gets no row chrome
 * and no glyph. It disappears entirely while the rail is collapsed, which is
 * fine: a user who collapsed it is not reading this group.
 */
function ProjectEmptyRow() {
  // A bare `li`, not `SidebarMenuItem`: this is a caption, not a row, and
  // `SidebarMenuItem`'s styles assume a `SidebarMenuButton` child. `li` because
  // `SidebarMenu` renders a `ul`.
  return (
    <p className="px-2 py-1.5 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
      No projects yet
    </p>
  )
}

/**
 * Projects section of the rail.
 *
 * Reads nothing: `AppSidebar` calls `useProjects(user.id)` and hands the result
 * down, so this component never decides where project data comes from and stays
 * renderable from a loader payload later. The one thing it does pass on is
 * `userId`, for the same reason `ProjectsView` takes it — it partitions the
 * query keys each row's rename/delete mutation optimises and invalidates; the id
 * itself is re-read from the cookie server-side.
 *
 * Only the four states matter here — loading, failed, empty, populated — and
 * they are mutually exclusive: a failed *background* refetch keeps the rows it
 * already has instead of replacing them with an error, and `isPending` alone is
 * not enough to pick the skeleton, because a failed first load is pending *and*
 * errored. The three placeholder states get no `ProjectActions`: there is no
 * project there to act on.
 */
export function NavProjects({
  userId,
  projects,
  isPending,
  error,
}: {
  userId: string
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
            <ProjectRow key={project.id} userId={userId} project={project} />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
