import { Play } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useExecuteProject } from '#/features/dashboard/hooks/use-projects'

// import executeWorkflow from ''

export const ExecuteWorkflowButton = ({ projectId }: { projectId: string }) => {
  const executeProject = useExecuteProject()

  const handleExecuteWorkflow = () => {
    return executeProject.mutate({ projectId })
  }

  return (
    <Button
      disabled={executeProject.isPending}
      onClick={handleExecuteWorkflow}
      size={'icon-sm'}
    >
      <Play />
    </Button>
  )
}
