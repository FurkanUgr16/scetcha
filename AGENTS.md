# AGENTS.md

## REQUIRED: read the TanStack skills BEFORE making any code change

This is a TanStack Start app. Before editing **any** file in `src/`, open and read the
relevant rules in these three skill directories:

| Skill directory                                                                                    | Read when the change touches                                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`.pi/skills/tanstack-start-best-practices/`](.pi/skills/tanstack-start-best-practices/SKILL.md)   | server functions (`createServerFn`), API routes, request/function middleware, SSR + hydration, auth/cookie security, CSRF, error handling across the client/server boundary, deploy adapters & env config |
| [`.pi/skills/tanstack-query-best-practices/`](.pi/skills/tanstack-query-best-practices/SKILL.md)   | query keys, cache/staleTime/gcTime, mutations & optimistic updates, prefetching, pagination, retries, SSR dehydration, the QueryClient lifecycle                                                          |
| [`.pi/skills/tanstack-router-best-practices/`](.pi/skills/tanstack-router-best-practices/SKILL.md) | file-based routes & route tree, loaders, search params (validation/serialization/defaults), `Link`/`useNavigate`, preloading, code splitting, route context                                               |

Each directory is `SKILL.md` (category index) + `rules/*.md` (one rule per file). Read
`SKILL.md` first, then **only** the `rules/*.md` files that match what you are about to
change — e.g. adding a mutation → `mut-*.md`, adding a loader → `load-*.md`.

### Order of work

1. Identify which of the three areas the change touches (start / query / router).
2. `ls .pi/skills/<skill>/rules/` and read the matching rule files.
3. Only then write the code, and follow the rule exactly (naming included).
4. If a change spans areas (e.g. loader + query), also read
   [`.pi/skills/tanstack-integration-best-practices/`](.pi/skills/tanstack-integration-best-practices/SKILL.md)
   — it covers dehydrate/hydrate and loader↔query patterns.

Do not say "I know TanStack" — the rules files hold the project-specific decisions
(staleTime policy, query-key factory shape, preload defaults, hydration boundaries).
If a rule conflicts with what you were about to write, follow the rule and flag the
conflict to the user.

## Other skills in `.pi/skills/`

Load on demand, same pattern: `shadcn/`, `neon/`, `neon-postgres/`,
`neon-object-storage/`, `better-auth-best-practices/`,
`better-auth-security-best-practices/`, `email-and-password-best-practices/`,
`create-auth/`.

## Project stack

- TanStack Start, file-based routing in `src/routes`; `src/routeTree.gen.ts` is
  generated — never hand-edit it.
- Tailwind CSS v4, CSS-first config in `src/styles.css` (`@theme inline` tokens);
  `cn()` in `src/lib/utils.ts`; dark mode via `src/components/theme-provider.tsx`.
- Package manager: **bun** (`bun --bun run dev | build | test | lint | format | check`).
- Path alias: `#/*` → `src/*`.
- TanStack Query wiring lives in `src/integrations/tanstack-query/`; context typed in
  `src/routes/__root.tsx`.
- Keep dependencies minimal — add a package only when the task actually needs it.
