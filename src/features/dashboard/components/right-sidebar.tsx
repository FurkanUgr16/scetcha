import { Button } from '#/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import { ResizablePanel } from '#/components/ui/resizable'
import { IconPlayerPlay } from '@tabler/icons-react'
/**
 * Right-hand inspector for a project, rendered in the narrow panel of
 * `Projects`.
 *
 * Placeholder on purpose: what belongs here (layers, properties, assets) is not
 * built yet, so it renders its own name rather than invented UI. It takes no
 * props and sets no width of its own — the panel around it is sized by
 * `Projects`, which keeps the resizable constraints in one place.
 */

function RunButton({ projectId }: { projectId: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            size={'icon-sm'}
            onClick={() => {
              console.log(`Running ${projectId}`)
            }}
          >
            <div className="flex items-center gap-2">
              <IconPlayerPlay />
            </div>
          </Button>
        }
      />
      <TooltipContent>Run Workflow</TooltipContent>
    </Tooltip>
  )
}

export function RightSidebar({ projectId }: { projectId: string }) {
  return (
    <ResizablePanel
      className="bg-background"
      defaultSize="16rem"
      minSize="14rem"
      maxSize="36rem"
      groupResizeBehavior="preserve-pixel-size"
    >
      <div className="flex items-center justify-between border-b border-border p-2">
        <span className="text-muted-foreground text-xs border border-bg p-2.5">
          Credits: 2500
        </span>
        <RunButton projectId={projectId} />
      </div>
    </ResizablePanel>
  )
}
