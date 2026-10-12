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

## REQUIRED: React Flow / xyflow — look it up, never remember it

Any change that touches a flow canvas — code that imports `@xyflow/react` (or the old
`reactflow` package): `<ReactFlow />`, nodes, edges, handles, `MiniMap` / `Controls` /
`Background`, viewport, `useReactFlow`, custom node/edge types, whiteboard features —
requires reading [`.pi/skills/xyflow-react/SKILL.md`](.pi/skills/xyflow-react/SKILL.md)
**before** writing code.

**Your training data is not a valid source for React Flow.** The library renames public API
between versions (v11 → v12 renamed ~20 things, e.g. `onEdgeUpdate` → `onReconnect`,
`parentNode` → `parentId`, `nodeInternals` → `nodeLookup`) and keeps adding APIs that never
existed in your weights — `@xyflow/react@12.12.0` exports
`experimental_useOnNodesChangeMiddleware` / `experimental_useOnEdgesChangeMiddleware`, which
are not mentioned anywhere in the published docs. Every prop, hook, type, util, store selector and CSS
class you use must come from a source you opened **in this session**, in this order:

1. **Full docs dump** — `curl -fsSL https://reactflow.dev/llms-full.txt` (every docs page as one
   markdown file) and `https://reactflow.dev/llms.txt` (title → URL index). Grep them, never
   read them whole; the `rf` / `awk` single-page recipe is in the skill. No docs cache in this
   repo on purpose — a stale cache is just someone else's training data.
2. **Single page** — `fetch_content` on the matching `https://reactflow.dev/...` URL.
3. **Installed package** — `node_modules/@xyflow/react/dist/esm/` (`grep -n "^export" index.d.ts`
   is the whole public surface; then `types/` and `hooks/`) or
   <https://github.com/xyflow/xyflow> for ground truth about the exact version installed.

Then state which pages you checked. Docs beat memory; if the docs contradict a rule here, or
are ambiguous, say so instead of guessing. `@xyflow/react` is not a dependency yet — when it
is needed, `bun add @xyflow/react` and diff what you write against the changelog at
<https://github.com/xyflow/xyflow/blob/main/packages/react/CHANGELOG.md>.

## REQUIRED: Polar.sh — look it up, never remember it

Any change that talks to Polar — code importing `@polar-sh/*`, a checkout / customer portal /
webhook route, products, subscriptions, benefits, license keys, meters, or `polar` CLI use —
requires reading [`.pi/skills/polar/SKILL.md`](.pi/skills/polar/SKILL.md) **before** writing
code.

**Your training data is not a valid source for Polar.** Polar moved to date-based API
versions (`Polar-Version: YYYY-MM`, quarterly releases) and a versioned SDK entrypoint, and
that redesign is newer than your weights. Verified against `@polar-sh/sdk@1.0.2`:
`import { Polar } from '@polar-sh/sdk'` no longer exists (the root export ships error
classes only — it is `createPolar` from `@polar-sh/sdk/2026-10`), and there is no
`@polar-sh/sdk/webhooks` subpath. Stale snippets are still on some *official docs pages* and
in Polar's own agent skills, so the rule is: docs for behaviour and field meaning, the
**installed package + the OpenAPI file of your pinned API version** for import paths,
identifiers and payload shapes. Never write an SDK import, a `polar.<service>.<method>`
name, a webhook payload field, or a CLI flag from memory.

Docs are fetched live, never cached in the repo: `https://polar.sh/docs/llms-full.txt`
(grep it, ~780 KB) + `https://polar.sh/docs/llms.txt` (index) +
`https://polar.sh/docs/openapi/<version>.openapi.json` (schemas) — the `pl "<url-slug>"`
awk recipe and the three-tier lookup order are in the skill. Polar ships official skills
(`polar-integration`, `polar-testing`, `polar-migration`, `setup-polar`) at
<https://github.com/polarsource/skills> for recipes and checklists — but their import
snippets are already out of date, so tier 3 still arbitrates. State the API version +
environment (sandbox vs prod) your code targets in every Polar summary.

## Other skills in `.pi/skills/`

Load on demand, same pattern: `shadcn/`, `neon/`, `neon-postgres/`,
`neon-object-storage/`, `better-auth-best-practices/`,
`better-auth-security-best-practices/`, `email-and-password-best-practices/`,
`create-auth/`. (`xyflow-react/` and `polar/` are written by hand, not installed from a
registry, so they have no `skills-lock.json` entry — see their own sections above; both are
mirrored in `.agents/skills/` for other agents.)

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
- Flow canvas: `@xyflow/react` (v12 API, `import { ReactFlow } from '@xyflow/react'`). Not
  installed yet; when it is, its docs are fetched live from reactflow.dev — see the section
  above.
- Billing: Polar (`@polar-sh/sdk`, versioned entrypoint `@polar-sh/sdk/<api-version>`; the
  `@polar-sh/tanstack-start` and `@polar-sh/better-auth` adapters are the supported route
  shapes here). Not installed yet; docs fetched live from polar.sh — see the section above.

<!-- TRIGGER.DEV SKILLS START -->
## Trigger.dev agent skills

This project has Trigger.dev agent skills installed in `.agents/skills/`. Before writing or changing Trigger.dev code (background tasks, scheduled tasks, realtime, or chat.agent AI agents), load the most relevant skill: `trigger-authoring-chat-agent`, `trigger-authoring-tasks`, `trigger-chat-agent-advanced`, `trigger-cost-savings`, `trigger-getting-started`, `trigger-realtime-and-frontend`.
<!-- TRIGGER.DEV SKILLS END -->
