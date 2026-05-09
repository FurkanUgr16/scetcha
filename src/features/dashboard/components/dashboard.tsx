import {
  Card,
  CardTitle,
  CardContent,
  CardDescription,
  CardHeader,
  CardAction,
  CardFooter,
} from '#/components/ui/card'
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
import { SquareArrowOutUpRight, FolderX, Workflow } from 'lucide-react'
import { useCreateProject } from '../hooks/use-projects'
import { Link } from '@tanstack/react-router'

export const EmptyProject = () => {
  const createProject = useCreateProject()
  return (
    <Empty className="flex items-center justify-center h-full">
      <EmptyHeader>
        <EmptyMedia variant={'icon'}>
          <FolderX />
        </EmptyMedia>
        <EmptyTitle>No Projects Yet</EmptyTitle>
        <EmptyDescription>
          You have no projects yet. Create one to get started.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => createProject.mutate()}>Create Project</Button>
      </EmptyContent>
    </Empty>
  )
}

export const ProjectSkeleton = () => {
  return (
    <div className="grid grid-cols-4 gap-4 m-4">
      {[1, 2, 3, 4].map((i) => (
        <Card className="pt-0" key={i}>
          <CardHeader>
            <Skeleton className="aspect-square" />
          </CardHeader>
          <CardContent>
            <CardTitle>
              <Skeleton className="h-5 w-full " />
            </CardTitle>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export const DashboardPage = ({ projects }: { projects: Project[] }) => {
  return (
    <div className="grid grid-cols-4 gap-4 m-4">
      {projects.map((project) => (
        <Link
          to={'/dashboard/project/$projectId'}
          params={{ projectId: project.id }}
          preload={'render'}
        >
          <Card className="aspect-square p-0 hover:bg-accent " key={project.id}>
            <CardHeader className="flex items-center justify-center h-full">
              <Workflow size={50} />
            </CardHeader>
          </Card>
          <p className="mt-2 text-lg">{project.name}</p>
        </Link>
      ))}
    </div>
  )
}
