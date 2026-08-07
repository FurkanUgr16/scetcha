import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Workflow } from 'lucide-react'

export function NotFound() {
  return (
    <main className="flex min-h-svh items-center overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 py-24 text-center">
        <div className="border-border bg-foreground/2 mx-auto flex size-14 items-center justify-center rounded-2xl border">
          <Workflow className="text-muted-foreground size-6" />
        </div>

        <p className="text-muted-foreground mt-8 text-sm font-medium">404</p>
        <h1 className="mx-auto mt-3 max-w-lg text-balance text-4xl font-medium tracking-tight md:text-5xl">
          This node leads nowhere.
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-md text-balance md:text-lg">
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back to a working canvas.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link to="/">Back to home</Link>
          </Button>
          <Button asChild variant="outline">
            <a href="mailto:support@scetcha.ai">Contact support</a>
          </Button>
        </div>
      </div>
    </main>
  )
}
