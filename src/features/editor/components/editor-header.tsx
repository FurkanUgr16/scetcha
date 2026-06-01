import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '#/components/ui/breadcrumb'
import { Panel } from '@xyflow/react'
import { Link } from '@tanstack/react-router'
import { useSuspenseProjectById } from '#/features/dashboard/hooks/use-projects'
import { Suspense } from 'react'
import { Spinner } from '#/components/ui/spinner'
import { Card } from '#/components/ui/card'
import { Cloud, CloudCheck } from 'lucide-react'

type EditorHeaderProps = {
  projectId: string
}

export const EditorHeader = ({ projectId }: EditorHeaderProps) => {
  return (
    <Panel position="top-left">
      <Card className="flex items-center justify-between p-4 ">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/dashboard">Projects</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <Suspense fallback={<Spinner className="animate-spin" />}>
              <ProjectBreadCrumb projectId={projectId} />
            </Suspense>
          </BreadcrumbList>
        </Breadcrumb>
      </Card>
    </Panel>
  )
}

const ProjectBreadCrumb = ({ projectId }: { projectId: string }) => {
  const {
    data: { project },
  } = useSuspenseProjectById(projectId)
  return (
    <>
      <BreadcrumbSeparator />
      <BreadcrumbItem>{project.name}</BreadcrumbItem>
    </>
  )
}
