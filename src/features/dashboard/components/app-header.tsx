import { ModeToggle } from '#/components/mode-toggle'
import { SidebarTrigger } from '#/components/ui/sidebar'

export const AppHeader = () => {
  return (
    <header className="flex justify-between h-12 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger />
      <ModeToggle />
    </header>
  )
}
