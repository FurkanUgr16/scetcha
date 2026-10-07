# pf-route-prefetch: Prefetch Data During Route Transitions

## Priority: MEDIUM

## Explanation

Prefetch query data in route loaders so it's available instantly when the page renders. Use `await queryClient.query(...)` for critical data that should block navigation, and `queryClient.query(...).catch(noop)` for non-critical data that can load in the background. (`ensureQueryData` / `prefetchQuery` were the old names — deprecated since 5.102.0, see `pf-query-method`.)

## Bad Example

```tsx
// No prefetching — data only loads after route renders
export const Route = createFileRoute('/posts/$postId')({
  component: PostPage,
})

function PostPage() {
  const { postId } = Route.useParams()
  // Fetch starts only after component mounts — shows loading spinner
  const { data, isPending } = useQuery({
    queryKey: ['post', postId],
    queryFn: () => fetchPost(postId),
  })

  if (isPending) return <Skeleton />
  return <Post data={data} />
}
```

## Good Example

```tsx
export const Route = createFileRoute('/posts/$postId')({
  loader: async ({ params, context: { queryClient } }) => {
    // Critical — block navigation until loaded; throws -> error boundary
    await queryClient.query({
      queryKey: ['post', params.postId],
      queryFn: () => fetchPost(params.postId),
    })

    // Non-critical — prefetch but don't block navigation, never rejects
    queryClient
      .query({
        queryKey: ['post-comments', params.postId],
        queryFn: () => fetchComments(params.postId),
      })
      .catch(noop)
  },
  component: PostPage,
})

function PostPage() {
  const { postId } = Route.useParams()

  // Data is already in cache — renders instantly
  const { data: post } = useSuspenseQuery({
    queryKey: ['post', postId],
    queryFn: () => fetchPost(postId),
  })

  // May still be loading, but won't block the page
  const { data: comments, isPending } = useQuery({
    queryKey: ['post-comments', postId],
    queryFn: () => fetchComments(postId),
  })

  return (
    <article>
      <PostContent post={post} />
      {isPending ? <CommentsSkeleton /> : <Comments data={comments} />}
    </article>
  )
}
```

## Good Example: Parallel Prefetching

```tsx
loader: async ({ params, context: { queryClient } }) => {
  // Prefetch multiple independent queries in parallel
  await Promise.all([
    queryClient.query({
      queryKey: ['post', params.postId],
      queryFn: () => fetchPost(params.postId),
    }),
    queryClient.query({
      queryKey: ['author', params.postId],
      queryFn: () => fetchAuthor(params.postId),
    }),
  ])
}
```

## Context

- `query()` returns cached data when it is within `staleTime` and fetches otherwise
- A rejected prefetch now has to be swallowed explicitly (`.catch(noop)` — `noop` is exported from `@tanstack/react-query`) — that is what the old `prefetchQuery`-never-throws guarantee used to give you, and a rejection inside a loader's `Promise.all` fails the whole navigation
- Without a `staleTime` above 0, prefetched data is immediately stale and refetches on mount
- Set `staleTime` on the corresponding `useQuery` to prevent double-fetching
- Use `queryOptions` factory to share configuration between loader and component
- For SSR, see the `ssr-dehydration` rule for the full hydration pattern
