import { createFileRoute } from '@tanstack/react-router'

import { ScetchaLogo } from '#/components/logo/scetcha-logo'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <ScetchaLogo className="size-12" />
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight">Scetcha</h1>
        <p className="text-muted-foreground max-w-md text-balance">
          Fresh start — TanStack Start + Tailwind CSS only. Start building the
          new app in <code>src/routes</code>.
        </p>
      </div>
      <p className="text-muted-foreground text-xs">
        Edit <code>src/routes/index.tsx</code> to get going.
      </p>
    </main>
  )
}
