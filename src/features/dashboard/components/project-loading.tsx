import { IconLoader2 } from '@tabler/icons-react'

export function ProjectLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="text-muted-foreground flex items-center gap-2">
        <IconLoader2 className="size-5 animate-spin" />
        <span className="text-sm">Loading workflow</span>
      </div>
    </div>
  )
}
