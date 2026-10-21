import type { ComponentProps } from 'react'
import type { TablerIcon } from '@tabler/icons-react'

import { Spinner } from '#/components/ui/spinner'
import { cn } from '#/lib/utils'

/**
 * A node's icon — the same mark the toolbar lists the node by — or the spinner that
 * stands in for it while that node's model is running.
 *
 * One component for both states because the spinner is not an addition next to the
 * icon, it *replaces* it: the header keeps its width and the board does not jump
 * when a run starts.
 */
export function NodeIcon({
  icon: Icon,
  running,
  className,
}: { icon: TablerIcon; running?: boolean } & ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center',
        className,
      )}
    >
      {running ? (
        <Spinner className="size-3.5" />
      ) : (
        <Icon className="size-3.5" />
      )}
    </span>
  )
}
