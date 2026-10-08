import { QueryClient } from '@tanstack/react-query'

/**
 * How long a result counts as fresh — one value for the server and the client,
 * because `getContext()` runs once per request on the server and once in the
 * browser, so both sides always agree on staleness.
 *
 * This is not just a request-count knob, it is what keeps SSR markup and the
 * hydrated DOM identical:
 *
 * - `useSuspenseQuery` clamps `staleTime` to a 1s minimum (`ensureSuspenseTimers`
 *   in `@tanstack/react-query`), so with the default `staleTime: 0` the entry a
 *   route loader seeded is *always* older than the clamp by the time the browser
 *   hydrates — download + parse + hydration alone take longer than that.
 * - A stale entry makes React Query report `isFetching: true` **optimistically**
 *   on the first (hydration) render, because it is about to refetch on mount.
 * - The server render, milliseconds after its own fetch, saw `isFetching: false`.
 *
 * Any markup derived from `isFetching` — e.g. `<Button disabled={isFetching}>` —
 * then renders `disabled` on the client but not in the HTML, and React logs a
 * hydration mismatch. Keep this comfortably above page-load + hydration time and
 * the loader's data is still fresh at hydration, so neither side is fetching.
 *
 * It does not make the UI feel stale: every mutation invalidates its queries, so
 * the author's own writes land immediately, and `refetchOnMount`/`refetchOnWindowFocus`
 * still fire once this window expires.
 */
export const DEFAULT_STALE_TIME = 60_000

export function getContext() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DEFAULT_STALE_TIME,
      },
    },
  })

  return {
    queryClient,
  }
}
export default function TanstackQueryProvider() {}
