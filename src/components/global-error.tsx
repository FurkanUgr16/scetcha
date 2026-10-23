import { Link, useRouter } from '@tanstack/react-router'
import {
  IconAlertTriangle,
  IconChevronDown,
  IconHome,
  IconRefresh,
} from '@tabler/icons-react'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible'

import { useEffect } from 'react'
import * as Sentry from '@sentry/tanstackstart-react'

import type { ErrorComponentProps } from '@tanstack/react-router'

/** Never ship internals to the browser — only the status code is safe. */
function readStatus(error: unknown) {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const { status } = error
    if (typeof status === 'number' && status >= 400 && status <= 599) {
      return status
    }
  }
  return 500
}

function readDetail(error: unknown) {
  if (error instanceof Error) return error.message
  if (typeof error === 'string' && error) return error
  return null
}

export function GlobalError({ error, info, reset }: ErrorComponentProps) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  const router = useRouter()

  const status = readStatus(error)
  // Dev-only: production gets the status code and a generic line.
  const detail = import.meta.env.DEV ? readDetail(error) : null
  const stack = import.meta.env.DEV ? info?.componentStack : undefined

  function retry() {
    // Re-run loaders for the active matches, then clear the boundary.
    void router.invalidate()
    reset()
  }

  return (
    <main className="flex min-h-svh items-center overflow-hidden">
      <div className="mx-auto w-full max-w-7xl px-6 py-24 text-center">
        <div className="border-border bg-foreground/2 mx-auto flex size-14 items-center justify-center rounded-2xl border">
          <IconAlertTriangle className="text-muted-foreground size-6" />
        </div>

        <p className="text-muted-foreground mt-8 text-sm font-medium">
          {status}
        </p>
        <h1 className="mx-auto mt-3 max-w-lg text-balance text-4xl font-medium tracking-tight md:text-5xl">
          The canvas hit a snag.
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-md text-balance md:text-lg">
          Something went wrong while loading this view. Your work is safe — try
          again, or head back to a working board.
        </p>

        <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 text-left">
          <Alert variant="destructive">
            <IconAlertTriangle />
            <AlertTitle>
              {status >= 500 ? 'Server error' : `Request failed (${status})`}
            </AlertTitle>
            <AlertDescription>
              {detail ??
                'An unexpected error occurred. The details were not shared for your safety.'}
            </AlertDescription>
          </Alert>

          {stack ? (
            <Collapsible>
              <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
                <IconChevronDown data-icon="inline-start" />
                Component stack
              </CollapsibleTrigger>
              <CollapsibleContent>
                <pre className="bg-muted text-muted-foreground mt-2 max-h-60 overflow-auto p-3 font-mono text-xs whitespace-pre-wrap">
                  {stack}
                </pre>
              </CollapsibleContent>
            </Collapsible>
          ) : null}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button onClick={retry}>
            <IconRefresh data-icon="inline-start" />
            Try again
          </Button>
          <Button
            render={<Link to="/" />}
            variant="outline"
            // render prop is a <Link> → an <a>, not a native button
            nativeButton={false}
          >
            <IconHome data-icon="inline-start" />
            Back to home
          </Button>
        </div>
      </div>
    </main>
  )
}
