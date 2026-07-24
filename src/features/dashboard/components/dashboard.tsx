import { Card, CardHeader } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyContent,
  EmptyDescription,
  EmptyTitle,
} from '#/components/ui/empty'
import { Button } from '#/components/ui/button'

import type { Project } from '#/generated/prisma/client'
import { Waypoints, FolderX, Plus } from 'lucide-react'
import { useCreateProject } from '../hooks/use-projects'
import { Link } from '@tanstack/react-router'

export const EmptyProject = () => {
  const createProject = useCreateProject()
  return (
    <Empty className="flex items-center justify-center h-full w-full">
      <EmptyHeader>
        <EmptyMedia variant={'icon'}>
          <FolderX />
        </EmptyMedia>
        <EmptyTitle>No Projects Yet</EmptyTitle>
        <EmptyDescription>
          You haven&apos;t created any projects yet. Get started by creating
          your first project.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => createProject.mutate()}>
          <Plus />
          Create Project
        </Button>
      </EmptyContent>
    </Empty>
  )
}

export const ProjectSkeleton = () => {
  return (
    <div className="grid grid-cols-4 p-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="size-[90%]">
          <Card className="aspect-square hover:bg-accent">
            <CardHeader className="flex items-center justify-center h-full">
              <Skeleton className="size-16 rounded-md" />
            </CardHeader>
          </Card>
          <Skeleton className="mt-4 h-6 w-3/4" />
        </div>
      ))}
    </div>
  )
}

export const DashboardPage = ({ projects }: { projects: Project[] }) => {
  return (
    <div className="grid grid-cols-4 gap-6 m-4">
      {projects.map((project) => (
        <Link
          to={'/dashboard/project/$projectId'}
          params={{ projectId: project.id }}
          preload={'render'}
          key={project.id}
        >
          <Card className="aspect-square hover:bg-accent">
            <CardHeader className="flex items-center justify-center h-full">
              <Waypoints size={48} />
            </CardHeader>
          </Card>
          <div className="flex flex-col justify-center mt-2 gap-2">
            <p className="text-xl">{project.name}</p>
            <div className="flex items-center space-x-2">
              <p className="text-xs text-muted-foreground truncate">
                Created At: {project.createdAt.toLocaleDateString()}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                Last Update: {project.updatedAt.toLocaleDateString()}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
