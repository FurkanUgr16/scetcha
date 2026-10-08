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
import { useCreateProject } from '#/features/dashboard/project/hooks/use-projects'

import type { Project } from '#/db/schema'

const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to="/dashboard/project/$projectId"
      params={{ projectId: project.id }}
      className=" group/tile flex flex-col gap-2 outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
      preload={'render'}
    >
      <Card
        size="sm"
        className="aspect-square transition-colors group-hover/tile:bg-accent"
      >
        <CardHeader className="flex h-full items-center justify-center">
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

export function ProjectCardSkeleton() {
  return (
    <div className="size-[90%]">
      <Card className="aspect-square hover:bg-accent">
        <CardHeader className="flex items-center justify-center h-full">
          <Skeleton className="size-16 rounded-md" />
        </CardHeader>
      </Card>
      <Skeleton className="mt-4 h-6 w-3/4" />
    </div>
  )
}

function EmptyProjects() {
  const { mutate: createProject, isPending } = useCreateProject()

  return (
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

export function ProjectsView({ projects }: { projects: Array<Project> }) {
  if (projects.length === 0) {
    return <EmptyProjects />
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 px-4">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  )
}
