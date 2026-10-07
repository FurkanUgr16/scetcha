import { Link } from '@tanstack/react-router'
import { IconCategory, IconFolderX, IconPlus } from '@tabler/icons-react'

import { Button } from '#/components/ui/button'
import { Card, CardHeader } from '#/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { Skeleton } from '#/components/ui/skeleton'
import { Spinner } from '#/components/ui/spinner'
import { useCreateProject } from '#/features/dashboard/project/hooks'

import type { Project } from '#/db/schema'

/** Four cards across the page — the target column count, reached at `lg`. */
const CARDS_PER_ROW = 4

/**
 * One column on a phone, two from `sm`, four from `lg`.
 *
 * Writing the four-column target as `lg:grid-cols-4` rather than a bare
 * `grid-cols-4` is what keeps the square tiles usable at narrow widths — a bare
 * four-column grid gives each tile ~90 px on a phone, and the meta lines under
 * it would wrap into unreadable slivers. The row still ends up four across on a
 * desktop, which is the layout being asked for.
 */
const projectGridClasses =
  'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'

/**
 * The tile and the meta block under it, in both the real card and its skeleton.
 *
 * `flex-col` because `<a>` is inline by default: without it the `Card` inside
 * would size against the `li` and the anchor's own hover/focus box would not
 * cover the label below the tile. `gap-2` is the space between tile and label.
 */
const projectTileClasses =
  'group/tile flex flex-col gap-2 outline-none focus-visible:ring-2 focus-visible:ring-ring/30'

/**
 * Square thumbnail tile — the canvas preview goes here once `project.data` is
 * rendered rather than only stored, which is why it is an empty frame today.
 *
 * `group-hover/tile:bg-accent` is written on the `Card` but keyed to the `Link`'s
 * group, so the tile reacts to the whole anchor (label included) rather than to
 * the tile alone; `transition-colors` keeps it from snapping.
 */
const projectTileCardClasses =
  'aspect-square transition-colors group-hover/tile:bg-accent'

/**
 * Fixed locale on purpose: `createdAt`/`updatedAt` format on the server during
 * SSR *and* again on the client during hydration, and letting them fall back to
 * the runtime locale makes the two disagree for anyone outside `en-US`
 * (`ssr-hydration-safety`) — the same reason `ProjectCardSkeleton` below uses
 * fixed fractional widths. `toLocaleDateString()` is the trap this avoids.
 */
const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

/**
 * One project in the grid: a square tile, then its name and dates underneath.
 *
 * The whole tile *and* its label are one `Link` to the editor — a real `<a>`
 * with a valid `href`, so cmd/ctrl-click and middle-click open another tab and
 * screen readers announce one link rather than three stacked boxes
 * (`nav-link-component`). Navigation is deliberately *not* an `onClick` on the
 * `Card`, and `preload` is left unset: `#/router` already sets
 * `defaultPreload: 'intent'`, and forcing `preload="render"` here would fire a
 * preload for every project on mount instead of the one the user hovers.
 *
 * `size="sm"` because four tiles share a row — `default` gives every card 2 rem
 * of inner spacing, which reads as a void around a single glyph at that width.
 * The `CardHeader` override is the centring: `cn` drops the component's own
 * `grid`/`items-start` in favour of `flex`/`items-center`, so the glyph sits in
 * the middle of the square.
 */
function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to="/dashboard/project/$projectId"
      params={{ projectId: project.id }}
      className={projectTileClasses}
    >
      <Card size="sm" className={projectTileCardClasses}>
        <CardHeader className="flex h-full items-center justify-center">
          {/* One glyph for every project: `project` has no `icon` or thumbnail
              column, and `data` is `null` until the editor saves for the first
              time (`createProject` writes it that way), so there is nothing
              real to preview yet. Same honesty as the rail's `IconFolder`. */}
          <IconCategory className="size-12 opacity-60 transition-opacity group-hover/tile:opacity-100" />
        </CardHeader>
      </Card>
      <div className="flex flex-col gap-1">
        <p className="truncate font-heading text-base font-semibold tracking-wider uppercase">
          {project.name}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <time dateTime={project.createdAt.toISOString()}>
            Created: {dateFormatter.format(project.createdAt)}
          </time>
          <span aria-hidden>·</span>
          <time dateTime={project.updatedAt.toISOString()}>
            Updated: {dateFormatter.format(project.updatedAt)}
          </time>
        </div>
      </div>
    </Link>
  )
}

/**
 * Same box as `ProjectCard` — tile, gap, label — so the grid does not reflow
 * when the real cards land.
 *
 * Fractional widths only, never a computed one: `SidebarMenuSkeleton`
 * randomises its bar width in a `useState` initialiser, which is why
 * `nav-projects.tsx` hand-rolls its own skeleton; any value picked per render
 * here would mismatch hydration the same way.
 */
function ProjectCardSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Card size="sm" className="aspect-square">
        <CardHeader className="flex h-full items-center justify-center">
          <Skeleton className="size-12" />
        </CardHeader>
      </Card>
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-full" />
    </div>
  )
}

/**
 * First-run screen: nothing to look at, and the one action that changes that.
 *
 * `EmptyContent` carries a real `Button` here rather than pointing at the rail,
 * because this screen *is* the first thing a new account sees and the rail is
 * collapsed by default on a phone — the affordance has to be where the eyes
 * already are. The rail's row stays as-is; both call the same
 * `useCreateProject`, which owns the invalidation and the redirect to the new
 * project, so the two buttons cannot drift apart.
 *
 * `isPending` disables the button and swaps the glyph for a `Spinner`
 * (`mut-loading-states`) — it is per `useMutation` call, so it blocks this
 * button's double clicks without being wired to the rail's.
 */
function EmptyProjects({ userId }: { userId: string }) {
  const { mutate: createProject, isPending } = useCreateProject(userId)

  return (
    // `border` because `Empty` sets `border-dashed` without a width, so the
    // frame is invisible until a consumer asks for one. `Empty` is already
    // `flex-1`, so it fills the `SidebarInset` column instead of needing `h-full`.
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconFolderX />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          You haven&apos;t created any projects yet. Get started by creating
          your first project.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => createProject()} disabled={isPending}>
          {isPending ? <Spinner /> : <IconPlus />}
          {isPending ? 'Creating…' : 'Create project'}
        </Button>
      </EmptyContent>
    </Empty>
  )
}

/**
 * Projects view of `/dashboard`: the square-tile grid, plus the two states that
 * replace it (loading, first run).
 *
 * Presentational, exactly like `nav-projects.tsx` — the route calls
 * `useProjects(user.id)` and hands the result down, so this never decides where
 * project data comes from, and `userId` is passed in for the same reason (it
 * partitions the query key `useCreateProject` invalidates; the id itself is
 * re-read from the cookie server-side).
 *
 * The three states are mutually exclusive and cover the page on their own, so
 * the `sr-only` page heading stays with the route — the route owns page chrome.
 * `error` is not one of them: the `/dashboard` loader awaits the same query and
 * throws, so a failed list lands on the route error boundary rather than here.
 */
export function ProjectsView({
  userId,
  projects,
  isPending,
}: {
  userId: string
  projects: Array<Project>
  isPending: boolean
}) {
  // The loader guarantees data, so `isPending` only flips if the cache entry was
  // dropped after the loader ran; it costs one line to not paint "No projects
  // yet" in that moment. One row's worth of tiles (`CARDS_PER_ROW`) so the
  // pending screen is the same shape as the loaded one.
  if (isPending && projects.length === 0) {
    return (
      <ul className={projectGridClasses}>
        {Array.from({ length: CARDS_PER_ROW }, (_, index) => (
          <li key={index}>
            <ProjectCardSkeleton />
          </li>
        ))}
      </ul>
    )
  }

  if (projects.length === 0) {
    return <EmptyProjects userId={userId} />
  }

  return (
    <ul className={projectGridClasses}>
      {projects.map((project) => (
        <li key={project.id}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  )
}
