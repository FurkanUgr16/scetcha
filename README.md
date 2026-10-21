# Scetcha

TanStack Start (file-based routing) + Tailwind CSS v4. Nothing else — the app was
reset for a pivot; auth, database, billing, email, AI nodes, Sentry and shadcn were
removed.

# Getting Started

```bash
bun install
bun --bun run dev
```

# Building For Production

```bash
bun --bun run build
```

## Testing

This project uses [Vitest](https://vitest.dev/).

```bash
bun --bun run test
```

## Styling

[Tailwind CSS](https://tailwindcss.com/) v4, CSS-first config in `src/styles.css`
(`@theme inline` holds the design tokens). `cn()` in `src/lib/utils.ts` combines
`clsx` + `tailwind-merge`. Dark mode is driven by `src/components/theme-provider.tsx`
(the `.dark` class on `<html>`).

## Linting & Formatting

ESLint ([@tanstack/eslint-config](https://tanstack.com/config/latest/docs/eslint)) + Prettier.

```bash
bun --bun run lint
bun --bun run format
bun --bun run check
```

## Routing

File-based routes live in `src/routes`; `src/routes/__root.tsx` is the layout shell.
`src/routeTree.gen.ts` is generated — never edit it by hand.

```tsx
import { Link } from '@tanstack/react-router'

;<Link to="/about">About</Link>
```

## Server Functions

```tsx
import { createServerFn } from '@tanstack/react-start'

const getServerTime = createServerFn({ method: 'GET' }).handler(async () => {
  return new Date().toISOString()
})
```

## API Routes

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'

export const Route = createFileRoute('/api/hello')({
  server: {
    handlers: {
      GET: () => json({ message: 'Hello, World!' }),
    },
  },
})
```

## Data Fetching

Use the `loader` on a route, or TanStack Query (already wired in
`src/integrations/tanstack-query`, context typed in `src/routes/__root.tsx`).

```tsx
export const Route = createFileRoute('/people')({
  loader: async () => (await fetch('https://swapi.dev/api/people')).json(),
  component: PeopleComponent,
})
```

# Recovering the old app

Everything deleted in the pivot is in git history (`git checkout HEAD~1 -- <path>`),
and the uncommitted work-in-progress that existed before the reset is saved at
`../scetcha-pre-pivot-wip.patch`.

# Learn More

[TanStack documentation](https://tanstack.com) ·
[TanStack Start](https://tanstack.com/start)
