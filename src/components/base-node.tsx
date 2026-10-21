import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

export function BaseNode({
  className,
  status,
  ...props
}: ComponentProps<'div'> & {
  /** How the run currently streaming to the board sees this node, if at all. */
  status?: 'running' | 'failed'
}) {
  return (
    <div
      className={cn(
        'bg-card text-card-foreground relative rounded-md border',
        'hover:ring-1',
        // React Flow displays node elements inside of a `NodeWrapper`
        // component, which compiles down to a div with the class
        // `react-flow__node`. When a node is selected, the class `selected` is
        // added to the `react-flow__node` element. This allows us to style the
        // node when it is selected.
        'in-[.selected]:border-muted-foreground',
        'in-[.selected]:shadow-lg',
        // Which node a background run is busy with, and which one stopped it —
        // the two things a board of a dozen nodes cannot otherwise see. A
        // deliberate blue rather than `border-primary`, because this theme's
        // primary is orange, and orange reads as "selected" next to a live run.
        status === 'running' && 'border-blue-500 dark:border-blue-400',
        status === 'failed' && 'border-destructive',
        className,
      )}
      tabIndex={0}
      {...props}
    />
  )
}

/**
 * A container for a consistent header layout intended to be used inside the
 * `<BaseNode />` component.
 */
export function BaseNodeHeader({
  className,
  ...props
}: ComponentProps<'header'>) {
  return (
    <header
      {...props}
      className={cn(
        'mx-0 my-0 -mb-1 flex flex-row items-center justify-between gap-2 px-3 py-2',
        // Remove or modify these classes if you modify the padding in the
        // `<BaseNode />` component.
        className,
      )}
    />
  )
}

/**
 * The title text for the node. To maintain a native application feel, the title
 * text is not selectable.
 */
export function BaseNodeHeaderTitle({
  className,
  ...props
}: ComponentProps<'h3'>) {
  return (
    <h3
      data-slot="base-node-title"
      className={cn('user-select-none flex-1 font-semibold', className)}
      {...props}
    />
  )
}

export function BaseNodeContent({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      data-slot="base-node-content"
      className={cn('flex flex-col gap-y-2 p-3', className)}
      {...props}
    />
  )
}

export function BaseNodeFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="base-node-footer"
      className={cn(
        'flex flex-col items-center gap-y-2 border-t px-3 pb-3 pt-2',
        className,
      )}
      {...props}
    />
  )
}
