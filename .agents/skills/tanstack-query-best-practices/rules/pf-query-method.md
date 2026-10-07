# pf-query-method: Use queryClient.query() for Imperative Fetches

## Priority: CRITICAL

## Explanation

One method covers every imperative (non-reactive) fetch: `queryClient.query(options)`,
with `queryClient.infiniteQuery(options)` as its infinite-query twin. Added in
`@tanstack/query-core` 5.102.0 ([PR #10658](https://github.com/TanStack/query/pull/10658),
RFC #9135), it replaces six methods that are now `@deprecated` in the shipped type
declarations and are removed in the next major (v6): `fetchQuery`, `prefetchQuery`,
`ensureQueryData`, `fetchInfiniteQuery`, `prefetchInfiniteQuery`,
`ensureInfiniteQueryData`.

Stale rules that tell you to reach for `ensureQueryData` in a loader are out of date —
a loader wants `await queryClient.query(...)`, which is the same behaviour under the
current name.

## Migration

| Deprecated                         | Replacement                                          |
| ---------------------------------- | ---------------------------------------------------- |
| `fetchQuery(options)`              | `query(options)`                                     |
| `prefetchQuery(options)`           | `query(options).catch(noop)`                         |
| `ensureQueryData(options)`         | `query({ ...options, staleTime: 'static' })`         |
| `fetchInfiniteQuery(options)`      | `infiniteQuery(options)`                             |
| `prefetchInfiniteQuery(options)`   | `infiniteQuery(options).catch(noop)`                 |
| `ensureInfiniteQueryData(options)` | `infiniteQuery({ ...options, staleTime: 'static' })` |

Pick by intent, not by the old name:

| Intent                                                    | Call                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------- |
| Route loader: have the data before rendering, fail loudly | `await queryClient.query(queryOptions)`                       |
| Prefetch on hover / for a route that may not be visited   | `queryClient.query(queryOptions).catch(noop)`                 |
| Data that never changes (licence, app config, geo lookup) | `queryClient.query({ ...queryOptions, staleTime: 'static' })` |

## Bad Example

```tsx
// @deprecated since 5.102.0 — gone in v6
loader: async ({ params, context: { queryClient } }) => {
  await queryClient.ensureQueryData(postQueries.detail(params.postId))
}

// @deprecated — identical behaviour to `query()`, only the name changed
loader: async ({ params, context: { queryClient } }) => {
  await queryClient.fetchQuery(postQueries.detail(params.postId))
}

// @deprecated — silently swallows errors
loader: async ({ params, context: { queryClient } }) => {
  queryClient.prefetchQuery(commentQueries.forPost(params.postId))
}
```

## Good Example

```tsx
import { noop } from '@tanstack/react-query' // re-exported from query-core

export const Route = createFileRoute('/posts/$postId')({
  loader: async ({ params, context: { queryClient } }) => {
    // Critical: respects `staleTime`, awaits, throws -> route error boundary
    await queryClient.query(postQueries.detail(params.postId))

    // Non-critical: prefetch in the background, never rejects
    queryClient.query(commentQueries.forPost(params.postId)).catch(noop)
  },
  component: PostPage,
})

function PostPage() {
  const { postId } = Route.useParams()
  // Same queryOptions -> guaranteed cache hit
  const { data: post } = useSuspenseQuery(postQueries.detail(postId))
  return <Post data={post} />
}
```

## Good Example: Static Data

```tsx
// `ensureQueryData`'s documented substitute: never goes stale on its own.
const appConfigOptions = queryOptions({
  queryKey: ['app-config'],
  queryFn: fetchAppConfig,
  staleTime: 'static',
})

await queryClient.query(appConfigOptions)
```

## Options

`query()` takes `QueryOptions` with `queryKey` required — plus `select`, which applies
to the resolved value without changing what is cached. Observer-only flags are not
accepted (`enabled`, `refetchOnMount`, `refetchOnWindowFocus`, `refetchOnReconnect`,
`refetchInterval`, `retryOnMount`, `placeholderData`, `notifyOnChangeProps`,
`throwOnError`, `suspense`); those belong to `useQuery`. `infiniteQuery()` adds
`initialPageParam` and an optional `pages` / `getNextPageParam` pair for refetching a
fixed number of pages from the start.

## Context

- **Retries are off by default** (`retry: false`) on `query()`/`infiniteQuery()` — there
  is no observer to retry through a re-render. Set `retry` explicitly if a loader
  should retry.
- `queryFn: skipToken` is respected: the query counts as disabled and the call throws
  when it cannot return cached data.
- `staleTime` is `number | 'static'` (and may be a function of the `Query`). `'static'`
  means never stale: it beats `refetchOnMount`/`refetchOnReconnect`/`refetchOnWindowFocus:
'always'`, and `refetchQueries` — which is what `invalidateQueries` delegates to —
  never refetches a query whose only observers are static. Reserve it for data that
  genuinely does not change; keep a numeric `staleTime` for anything a mutation must
  refresh (see `cache-stale-time`).
- Invalidating still marks static data as stale; what is skipped is the automatic
  refetch. That asymmetry is why `'static'` belongs on config-like queries only.
- Always pass a `queryOptions()` factory rather than an inline object, so the loader and
  the component cannot drift (`qk-factory-pattern`, `pf-stale-time-config`).
- Errors: `query()` rejects, `.catch(noop)` swallows — the old
  `prefetchQuery`-never-throws guarantee is now explicit at the call site.
