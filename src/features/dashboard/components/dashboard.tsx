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
import { FolderX } from 'lucide-react'
import { useCreateProject } from '../hooks/use-projects'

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
          <Skeleton className="aspect-square" />
          <CardHeader>
            <Skeleton className="h-5 w-full " />
          </CardHeader>
        </Card>
      ))}
    </div>
  )
}

export const Dashboard = ({ projects }: { projects: Project[] }) => {
  return <div>Dashboard</div>
}
