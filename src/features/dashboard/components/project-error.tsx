import { Link, useParams, useRouter } from '@tanstack/react-router'
import {
  IconAlertTriangle,
  IconChevronDown,
  IconFolderX,
  IconLayoutGrid,
  IconRefresh,
} from '@tabler/icons-react'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible'
import { Kbd } from '#/components/ui/kbd'
import { PAGINATION } from '../project/params'

import type { ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'
import * as Sentry from '@sentry/tanstackstart-react'

/**
 * Error / not-found surface for the project editor.
 *
 * Same visual language as `#/components/global-error` (icon tile, status line,
 * headline, `Alert`, dev-only stack, two actions) but *contained*: this renders
 * inside `/_dashboard`'s `SidebarInset`, so it fills the outlet with `flex-1`
 * instead of `min-h-svh` and keeps the sidebar — the global boundary replaces
 * the whole document.
 *
 * It also knows the domain. The one error this route actually produces is a bad
 * `projectId`, so that case gets its own headline, the offending id, and
 * "Back to projects" as the primary action instead of a retry that can only
 * fail again.
 */

/**
 * Status code for the headline.
 *
 * Never ship internals to the browser — only the status is safe to show, and a
 * bare `Error` has none, hence the 500 default (`err-server-errors`: the status
 * is the part of a failure that is meaningful to a stranger).
 */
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

/**
 * Did this failure mean "there is no such project"?
 *
 * `getProjectById` (`#/features/dashboard/project/data`) answers a wrong,
 * deleted, or somebody-else's id with `throw new Error('Project not found')`,
 * and that message is the only thing which survives the server-function
 * boundary — seroval carries `name`/`message`, not a status. So the phrasing,
 * or an explicit 404 from anything else on the path, is the classifier. Both
 * readings are safe to show: a foreign id is meant to read as "not found".
 */
function isMissingProject(error: unknown) {
  if (readStatus(error) === 404) return true
  const detail = readDetail(error)
  return detail ? /not\s+found/i.test(detail) : false
}

type ProjectErrorViewProps = {
  missing: boolean
  status: number
  /** The broken id from the URL; shown only when the match carried one. */
  projectId?: string
  detail: string | null
  stack?: string
  /** Omitted when retrying cannot change the outcome — a missing project. */
  onRetry?: () => void
}

/**
 * The `projectId` this route was asked for.
 *
 * `shouldThrow: false` deliberately: this runs *inside* the failure screen, and
 * `useParams` throws an invariant when the match is gone — which would trade a
 * readable error for a blank one. The id only decorates a sentence, so losing it
 * is a cosmetic failure instead of a fatal one.
 */
function useProjectId() {
  return useParams({
    from: '/_dashboard/dashboard/project/$projectId/',
    shouldThrow: false,
  })?.projectId
}

function ProjectErrorView({
  missing,
  status,
  projectId,
  detail,
  stack,
  onRetry,
}: ProjectErrorViewProps) {
  // `search` is spelled out because `/dashboard`'s `validateSearch` makes the
  // pagination params required on any link to it — same values `app-sidebar`
  // sends, so "Back to projects" lands on page 1 instead of the last page the
  // user happened to be on.
  const backToProjects = (
    <Button
      render={
        <Link
          to="/dashboard"
          search={{
            page: PAGINATION.DEFAULT_PAGE,
            pageSize: PAGINATION.DEFAULT_PAGE_SIZE,
            search: '',
          }}
        />
      }
      // Primary when it is the only action (a missing project), secondary when
      // it sits next to "Try again" — one primary button per screen.
      variant={onRetry ? 'outline' : 'default'}
      // render prop is a <Link> → an <a>, not a native button
      nativeButton={false}
    >
      <IconLayoutGrid data-icon="inline-start" />
      Back to projects
    </Button>
  )

  const retry = onRetry ? (
    <Button onClick={onRetry}>
      <IconRefresh data-icon="inline-start" />
      Try again
    </Button>
  ) : null

  return (
    <div className="flex flex-1 items-center justify-center overflow-hidden px-6 py-16">
      <div className="mx-auto w-full max-w-xl text-center">
        <div className="border-border bg-foreground/2 mx-auto flex size-14 items-center justify-center rounded-2xl border">
          {missing ? (
            <IconFolderX className="text-muted-foreground size-6" />
          ) : (
            <IconAlertTriangle className="text-muted-foreground size-6" />
          )}
        </div>

        <p className="text-muted-foreground mt-8 text-sm font-medium">
          {status}
        </p>
        <h1 className="mx-auto mt-3 max-w-lg text-balance text-3xl font-medium tracking-tight md:text-4xl">
          {missing ? 'That project is gone.' : 'This board won’t load.'}
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-md text-balance md:text-lg">
          {missing ? (
            <>
              No project matches{' '}
              {projectId ? (
                <Kbd className="max-w-full truncate">{projectId}</Kbd>
              ) : (
                'this link'
              )}{' '}
              under your account — it was deleted, or the link belongs to
              someone else.
            </>
          ) : (
            'Something went wrong while opening this workflow. Nothing was lost — boards are saved on the server.'
          )}
        </p>

        <div className="mx-auto mt-8 flex flex-col gap-3 text-left">
          <Alert variant="destructive">
            {missing ? <IconFolderX /> : <IconAlertTriangle />}
            <AlertTitle>
              {missing
                ? 'Project not found'
                : status >= 500
                  ? 'Server error'
                  : `Request failed (${status})`}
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
          {/* A missing project has no `onRetry`, so "Back to projects" is both
              the first and the only action; otherwise retry leads. */}
          {retry}
          {backToProjects}
        </div>
      </div>
    </div>
  )
}

/**
 * `errorComponent` for the editor route.
 *
 * Covers both ways this route fails: the loader rejecting (a bad `projectId`, a
 * dead database) and the editor throwing while it renders (a corrupt canvas in
 * `data`, a broken node) — one boundary, one explanation.
 */
export function ProjectError({ error, info, reset }: ErrorComponentProps) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  const router = useRouter()
  const projectId = useProjectId()

  const missing = isMissingProject(error)
  const status = missing ? 404 : readStatus(error)
  // Dev-only: production gets the status code and a generic line.
  const detail = import.meta.env.DEV ? readDetail(error) : null
  const stack = import.meta.env.DEV ? info?.componentStack : undefined

  // `reset()` alone only clears a *render* throw; the loader that rejected on a
  // bad id needs `router.invalidate()` to run again, and that also resets the
  // boundary (`load-error-handling`). Same order as `GlobalError`.
  function retryLoader() {
    void router.invalidate()
    reset()
  }

  return (
    <ProjectErrorView
      missing={missing}
      status={status}
      projectId={projectId}
      detail={detail}
      stack={stack}
      // A `projectId` that matches no row is not a transient failure —
      // invalidating re-runs the same loader onto the same answer — so the only
      // honest action left is the way out.
      onRetry={missing ? undefined : retryLoader}
    />
  )
}

/**
 * `notFoundComponent` for the same route — the contained twin of the root
 * `NotFound` page (`err-not-found`). Nothing throws `notFound()` here today;
 * this is what keeps a future one (or one from a child route) inside the
 * dashboard shell instead of bubbling to the full-document 404.
 */
export function ProjectNotFound() {
  const projectId = useProjectId()

  return (
    <ProjectErrorView
      missing
      status={404}
      projectId={projectId}
      detail={null}
    />
  )
}
