# AGENTS.md

## REQUIRED: read the TanStack skill BEFORE making any code change

This is a TanStack Start app. Before editing **any** file in `src/`, open the skill that
covers what you are about to touch:

| Skill                                                                                           | Read when the change touches                                                                                                                                                                              |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`.pi/skills/tanstack-start/`](.pi/skills/tanstack-start/SKILL.md)                              | server functions (`createServerFn`), API routes, request/function middleware, SSR + hydration, auth/cookie security, CSRF, error handling across the client/server boundary, deploy adapters & env config |
| [`.pi/skills/tanstack-query/`](.pi/skills/tanstack-query/SKILL.md)                              | query keys, cache/staleTime/gcTime, mutations & optimistic updates, prefetching, pagination, retries, SSR dehydration, the QueryClient lifecycle                                                          |
| [`.pi/skills/tanstack-router/`](.pi/skills/tanstack-router/SKILL.md)                            | file-based routes & route tree, loaders, search params (validation/serialization/defaults), `Link`/`useNavigate`, preloading, code splitting, route context                                               |
| [`.pi/skills/tanstack-form/`](.pi/skills/tanstack-form/SKILL.md) (`@tanstack/react-form-start`) | `useForm`/`form.Field`, validation (sync, async, server-side), array fields, `form.Subscribe` reactivity                                                                                                  |

Each skill is **one `SKILL.md`** — `## ` sections (`Overview`, `Core Concepts`, the API
sections, then `Best Practices` and `Common Pitfalls` at the end). There is no `rules/`
directory and no rule ids to look up, so do not `ls` for one: `grep -n '^## '` the
`SKILL.md` for the section you need and read that section, plus the two closing
sections. A change that spans areas has no separate integration skill — loader + query
lives in
[`tanstack-router` → _Integration with TanStack Query_](.pi/skills/tanstack-router/SKILL.md#integration-with-tanstack-query)
(dehydrate/hydrate, `ensureQueryData` in loaders).

### Order of work

1. Identify the area the change touches (start / query / router / form).
2. `grep -n '^## ' .pi/skills/<skill>/SKILL.md`, then read the matching section.
3. Only then write the code.
4. These skills are **generic vendor reference, not this repo's policy** — the decisions
   that make this app's TanStack code consistent live in the code and its comments: the
   `staleTime` policy is `DEFAULT_STALE_TIME` in
   [`src/integrations/tanstack-query/root-provider.tsx`](src/integrations/tanstack-query/root-provider.tsx),
   every query-key factory sits next to the hooks that use it (`queryKeys` in
   [`src/features/dashboard/project/hooks/use-projects.ts`](src/features/dashboard/project/hooks/use-projects.ts)),
   and preload/hydration choices are documented on the route that made them. Read the
   neighbouring file before deviating from it.

Do not say "I know TanStack": `@tanstack/react-router`, `-query` and `-start` are on
`latest` in `package.json`, so the skills know API your weights do not — and the files
above know the decisions no skill contains. If a skill contradicts what you were about to
write, follow it and flag the conflict to the user.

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
are ambiguous, say so instead of guessing. The installed version is in
`package.json` (`@xyflow/react`, currently `^12.12.0`) — diff what you write against the
changelog at <https://github.com/xyflow/xyflow/blob/main/packages/react/CHANGELOG.md>.

## REQUIRED: Polar payments — look it up, never remember it

Any change that touches money — code that imports `@polar-sh/better-auth` or `@polar-sh/sdk`
([`src/lib/auth.ts`](src/lib/auth.ts), [`src/lib/polar.ts`](src/lib/polar.ts)), checkouts and
product slugs, subscriptions, benefits, customer state, the customer portal, usage meters and
event ingestion, webhook handlers, sandbox-vs-production config — requires the docs below
**before** writing code.

**Your training data is not a valid source for Polar.** The SDK is versioned by _date inside the
import path_: the installed `@polar-sh/sdk@1.0.2` exposes `@polar-sh/sdk/2026-04`, `/2026-10`
and `/2027-01`, and `@polar-sh/better-auth@2.1.0` imports **only `/2026-10`** — use that
entrypoint, never mix dated versions. Anything older in your weights is the pre-1.0 SDK: there
is no `new Polar({ accessToken })` client with `polar.customers.list(...)` service properties
any more. It is `createPolarCore` plus standalone service functions —
`getStateExternalCustomers(polarClient)(id)` from `@polar-sh/sdk/2026-10/services/customers`.
Every method, param, plugin option and payload field must come from a source you opened **in
this session**, in this order:

1. **Full docs dump** — `curl -fsSL https://polar.sh/docs/llms-full.txt` (~800 KB: every docs
   page as one markdown file) and `https://polar.sh/docs/llms.txt` (title → URL index). Grep
   them, never read them whole. No docs cache in this repo on purpose — a stale cache is just
   someone else's training data.
2. **Single page** — `fetch_content` on the `.md` URL from the index, e.g. the adapter being
   integrated: <https://polar.sh/docs/integrate/sdk/adapters/better-auth.md>, or
   <https://polar.sh/docs/integrate/customer-state.md>,
   <https://polar.sh/docs/integrate/webhooks/endpoints.md>.
3. **Installed package** — `node_modules/@polar-sh/better-auth/README.md` (this adapter's README,
   pinned to the version actually installed; it can lag the live page, and the live page wins) and
   `node_modules/@polar-sh/sdk/dist/` for the exact exports of the dated entrypoint.

Then state which pages you checked. Docs beat memory; if the docs contradict a rule here, or are
ambiguous, say so instead of guessing. The installed versions are in `package.json`
(`@polar-sh/better-auth`, `@polar-sh/sdk`) — the adapter's peer range (`^1.0.2` today) decides
which SDK version is correct, so do not add a second Polar dependency or pin a different date.

This repo's decisions (read the file before deviating): one `polarClient` in
[`src/lib/polar.ts`](src/lib/polar.ts) — `environment: 'sandbox'`, and tokens, product IDs and
prices do **not** cross between sandbox and production; plugins are wired once in
[`src/lib/auth.ts`](src/lib/auth.ts) as `polar({ client, createCustomerOnSignUp: true,
use: [checkout(), portal(), usage()] })`, and the matching `polarClient()` from
`@polar-sh/better-auth/client` is **not yet attached** in [`src/lib/auth-client.ts`](src/lib/auth-client.ts)
— attach it there the first time UI needs `authClient.checkout()` / `authClient.customer.*`.
Polar params and webhook payloads are **snake_case** (`external_customer_id`,
`payload.data.customer_id`). Webhooks arrive at `/api/auth/polar/webhooks` (default base path)
and are verified with `POLAR_WEBHOOK_SECRET`. Ingest billable usage from the server that performs
the metered action — `authClient.usage.ingest()` trusts whatever the browser sends.

## Other skills in `.pi/skills/`

Each is a `SKILL.md` plus whatever it ships (`rules/` in `shadcn/`, `references/` in the
`neon*` ones, nothing in the rest). Load on demand: `shadcn/`, `neon/`, `neon-postgres/`,
`neon-object-storage/`, `better-auth-best-practices/`,
`better-auth-security-best-practices/`, `email-and-password-best-practices/`,
`create-auth/`. (`xyflow-react/` is written by hand, not installed from a registry, so it has
no `skills-lock.json` entry — see its own section above.)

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
- Flow canvas: `@xyflow/react` v12 (installed, `import { ReactFlow } from '@xyflow/react'`).
  Its docs are fetched live from reactflow.dev — see the section above.
- Payments: Polar via `@polar-sh/better-auth`, `createPolarCore` from `@polar-sh/sdk/2026-10`.
  Docs are fetched live from polar.sh — see the Polar section above.

<!-- TRIGGER.DEV SKILLS START -->

## Trigger.dev agent skills

This project has Trigger.dev agent skills installed in `.agents/skills/`. Before writing or changing Trigger.dev code (background tasks, scheduled tasks, realtime, or chat.agent AI agents), load the most relevant skill: `trigger-getting-started`, `trigger-realtime-and-frontend`.
<!-- TRIGGER.DEV SKILLS END -->
