import { useMutation } from '@tanstack/react-query'
import { usePostHog } from '@posthog/react'

import { toast } from '#/components/ui/toast'

import { runProjectServerFn } from '../functions'

/**
 * The variables `runProjectServerFn` takes — `{ data: { projectId } }`.
 *
 * Read off the server function like `UpdateProjectVariables` in `./use-projects`,
 * so the one validator in `../functions` stays the definition of what a run takes.
 */
type RunProjectVariables = Parameters<typeof runProjectServerFn>[0]

/**
 * Start a workflow run for a project — the *trigger* side of a run.
 *
 * Named like `useRunProject` in `../run-project-provider`, which is the *progress*
 * side (the realtime `{ projectId, runs, error }` context): a file that needs both
 * has to alias one of the imports. The split is the SDK's own — queuing a run needs
 * the secret key, so it goes through the server function, while watching one is a
 * scoped-token subscription the provider already holds.
 *
 * A mutation, not a query: `useMutation` is what gives a button `isPending` to
 * disable itself with and `data`/`error` for the result, and a run is a side effect
 * that no cache entry describes.
 *
 * Nothing is invalidated `onSuccess`, and that is deliberate rather than an
 * oversight. The run has only been *queued* at that point — the board it will write
 * is still the one the cache holds, and refetching it now would read a graph the run
 * has not touched yet. Node-by-node progress arrives over the tag subscription in
 * the provider, and the finished outputs land with the editor's own save. The
 * one thing worth invalidating is the failure path, which is a toast: a run that
 * never started would otherwise look like a run the board is simply not moving.
 */
export function useRunProject() {
  const posthog = usePostHog()

  return useMutation({
    mutationFn: ({ data }: RunProjectVariables) => runProjectServerFn({ data }),
    onSuccess: () => {
      posthog.capture('workflow_run_started')
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        title: 'Failed to start the run',
        description: error.message,
      })
    },
  })
}
