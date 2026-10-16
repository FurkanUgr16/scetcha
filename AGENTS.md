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

<!-- TRIGGER.DEV SKILLS START -->

## Trigger.dev agent skills

This project has Trigger.dev agent skills installed in `.agents/skills/`. Before writing or changing Trigger.dev code (background tasks, scheduled tasks, realtime, or chat.agent AI agents), load the most relevant skill: `trigger-authoring-chat-agent`, `trigger-authoring-tasks`, `trigger-chat-agent-advanced`, `trigger-cost-savings`, `trigger-getting-started`, `trigger-realtime-and-frontend`.
<!-- TRIGGER.DEV SKILLS END -->
