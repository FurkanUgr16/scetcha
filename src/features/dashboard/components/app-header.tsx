import { ModeToggle } from '#/components/mode-toggle'
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
} from '#/components/ui/breadcrumb'
import { Separator } from '#/components/ui/separator'
import { SidebarTrigger } from '#/components/ui/sidebar'
import { Link } from '@tanstack/react-router'
import { useSuspenseProjectById } from '../hooks/use-projects'
import { Suspense } from 'react'
import { Spinner } from '#/components/ui/spinner'



export const AppHeader = ({ projectId }: { projectId?: string }) => {

  return (
    <header className="flex justify-between h-12 shrink-0 items-center gap-2 border-b px-4">
      <div className="flex items-center justify-between space-x-2">
        {!projectId && <SidebarTrigger />}
        <Separator orientation="vertical" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/dashboard">Projects</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {projectId && (
              <Suspense fallback={<Spinner className="animate-spin" />}>
                <ProjectBreadCrumb projectId={projectId} />
              </Suspense>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div>
        <ModeToggle />
      </div>
    </header>
  )
}

const ProjectBreadCrumb = ({ projectId }: { projectId: string }) => {
  const { data: project } = useSuspenseProjectById(projectId)
  return (
    <>
      <BreadcrumbSeparator />
      <BreadcrumbItem>{project.name}</BreadcrumbItem>
    </>
  )
}
