---
name: xyflow-react
description: Grounded React Flow work for @xyflow/react (xyflow) - canvas, nodes, edges, handles, MiniMap, Controls, Background, viewport, useReactFlow, custom node/edge types, whiteboard and shadcn-style flow components. Use whenever adding or editing code that imports @xyflow/react or reactflow, or whenever a flow diagram / node editor / whiteboard is being built - and never write React Flow code from memory: look every API up in the live docs first.
---

# React Flow (`@xyflow/react`) - docs first, memory never

## Non-negotiable rule

**Do not write React Flow code from training data.** React Flow churns its API: v11 → v12
renamed ~20 public things, and later minors keep adding APIs that never existed in model
weights. Concrete proof, straight out of the published package: `@xyflow/react@12.12.0`
exports `experimental_useOnNodesChangeMiddleware` and `experimental_useOnEdgesChangeMiddleware`,
and the word "middleware" appears nowhere in the docs. If you did not check a source in this
session, you do not know the API.

Never write these from memory — always open the page:

- props of `<ReactFlow />` and every other bundled component
- hook names and return shapes (`useNodesState`, `useReactFlow`, `useStore`, ...)
- `Node` / `Edge` / `Connection` / change-object field names
- path utils (`getBezierPath`, `getSmoothStepPath`, ...) and their return tuples
- `useStore` selector paths (the internal store is not public API and it does change)
- CSS class names and CSS variables

If your recollection and the docs disagree, the docs win. If the docs are ambiguous, say so
in your answer instead of guessing, and check the source (tier 3 below).

There is deliberately **no cached copy of the docs in this repo**: a cache nobody refreshes
becomes exactly the stale source of truth we are guarding against. Fetch it live.

## Step 0 - pin what you are coding against

```bash
grep -nE '"(reactflow|@xyflow/react)"' package.json
grep -m1 '"version"' node_modules/@xyflow/react/package.json
```

Package name tells you the major: `reactflow` = v11 or older API, `@xyflow/react` = v12+.
Old majors keep their own docs: <https://v11.reactflow.dev>, <https://v10.reactflow.dev>.
Everything below describes **v12**.

Not installed yet? `bun add @xyflow/react`, then read the Quick Start and Building a Flow
pages before writing anything.

## Step 1 - look it up (three tiers, use the cheapest that answers)

**Tier 1 — whole docs site, one file, one command.** `https://reactflow.dev/llms-full.txt`
is every docs page as one markdown file (`## Learn`, `## Examples`, `## UI`,
`## API Reference`). Download it to a temp path **outside the repo**, once per session, then
grep it instead of fetching page by page:

```bash
RF="${TMPDIR:-/tmp}/reactflow-llms-full.txt"          # never commit docs into the repo
curl -fsSL https://reactflow.dev/llms-full.txt -o "$RF"

grep -n -iE "^#{2,4} .*(minimap|sub.?flow)" "$RF"  # find candidate page headings
grep -n -i "reconnectRadius" "$RF"                    # find an identifier anywhere

# print exactly one page (its '### ' heading -> the next one)
# match a substring of the heading; component pages are headed '### \<Background />',
# so pass "Background /" rather than fighting the backslash escaping.
rf() { awk -v h="$1" '!p && /^### / && index($0,h){p=1;next} p&&/^### /{exit} p' "$RF"; }
rf "useReactFlow()"
rf "Background /"
rf "Custom Nodes"
rf "Migrate to React Flow 12"
```

Never `cat` the whole file into context — pull the slice you need.

To pick a page by subject, grab the title → URL index:
`curl -fsSL https://reactflow.dev/llms.txt`. Headings in the full file mirror those URLs, so
`### useReactFlow()` ↔ `https://reactflow.dev/api-reference/hooks/use-react-flow`.

**Tier 2 — one page, live.** `fetch_content` on the URL from the index or from the map in
Step 2. After fetching, quote the fetched snippet — do not paraphrase it back into memory.

**Tier 3 — ground truth for the exact installed version** (use for anything type- or
behavior-critical; API pages also carry a `[Source on GitHub]` link):

```bash
# the whole public surface of the version actually installed:
grep -n "^export" node_modules/@xyflow/react/dist/esm/index.d.ts
# is this name real, and where does it come from?
grep -rn "experimental_useOnNodesChangeMiddleware\|useNodesData" node_modules/@xyflow/react/dist/esm/index.d.ts
ls node_modules/@xyflow/react/dist/esm/types/      # node.d.ts, edge.d.ts, ...
ls node_modules/@xyflow/react/dist/esm/hooks/      # hooks (some are newer than your memory AND the docs)
```

Upstream: source <https://github.com/xyflow/xyflow/tree/main/packages/react/src>, changelog
<https://github.com/xyflow/xyflow/blob/main/packages/react/CHANGELOG.md>, runnable examples
<https://github.com/xyflow/xyflow/tree/main/examples/react/src/examples> (each docs example
has a folder there — copy the real one instead of inventing it).

## Step 2 - task → page map

| Task                                               | Page to open                                                                                  |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| first canvas / install                             | `https://reactflow.dev/learn`                                                                 |
| nodes, edges, fitView, node types                  | `/learn/concepts/building-a-flow`                                                             |
| selecting, dragging, connecting, deleting          | `/learn/concepts/adding-interactivity`                                                        |
| pan/zoom, min/max zoom, controlled viewport        | `/learn/concepts/the-viewport`                                                                |
| MiniMap, Controls, Background, Panel               | `/learn/concepts/built-in-components`                                                         |
| custom node                                        | `/learn/customization/custom-nodes` + `/examples/nodes/custom-node`                           |
| handles (positions, multiple, `id`s)               | `/learn/customization/handles`                                                                |
| custom edge / edge label / edge toolbar            | `/learn/customization/custom-edges`, `/learn/customization/edge-labels`                       |
| styling with Tailwind, CSS vars, dark mode         | `/learn/customization/theming`, `/examples/styling/tailwind`                                  |
| blocking/validating a connection                   | `/examples/interaction/validation`, `/examples/interaction/prevent-cycles`                    |
| drag & drop from outside, context menu             | `/examples/interaction/drag-and-drop`, `/examples/interaction/context-menu`                   |
| save/restore, undo/redo, copy-paste                | `/examples/interaction/save-and-restore`, `/examples/interaction/undo-redo`                   |
| grouping / nested flows                            | `/learn/layouting/sub-flows`, `/examples/grouping/sub-flows`                                  |
| auto layout (dagre, elk)                           | `/learn/layouting/layouting`, `/examples/layout/dagre`, `/examples/layout/elkjs`              |
| many nodes / performance                           | `/learn/advanced-use/performance`, `/examples/nodes/stress`                                   |
| data flowing between nodes                         | `/learn/advanced-use/computing-flows`, `/examples/interaction/computing-flows`                |
| **SSR / hydration (this project: TanStack Start)** | `/learn/advanced-use/ssr-ssg-configuration`                                                   |
| TypeScript node/edge unions                        | `/learn/advanced-use/typescript`                                                              |
| whiteboard (draw, lasso, eraser, rectangle)        | `/learn/advanced-use/whiteboard`, `/examples/whiteboard/*`                                    |
| ready-made shadcn flow components                  | `## UI` in the full dump (Base Node, Base Handle, Data Edge, Node Search, Workflow Editor, …) |
| something is broken / warning in console           | `/learn/troubleshooting/common-errors`                                                        |

## Known v12 traps (re-verify before relying on them)

Source: `rf "Migrate to React Flow 12"`. Do not apply blind — open it.

- package/import: `import { ReactFlow } from '@xyflow/react'` (named, not default) +
  `import '@xyflow/react/dist/style.css'`.
- measured size lives in `node.measured.width|height`; `node.width|height` are now _fixed_
  inline-style dimensions (matters for layout libs and DB-loaded flows).
- `onEdgeUpdate` → `onReconnect` (also `reconnectEdge`, `reconnectRadius`,
  `edge.reconnectable`, `edgesReconnectable`).
- `node.parentNode` → `node.parentId`; custom-node props `xPos|yPos` →
  `positionAbsoluteX|positionAbsoluteY`.
- nodes/edges must be updated immutably (no object mutation); `nodeInternals` →
  `nodeLookup` in `useStore`.
- `getNodesBounds(nodes, { nodeOrigin })` (options object, not a bare arg).
- types: declare a union (`type AppNode = NumberNode | TextNode`) instead of one big
  `Node<Data>` generic.
- removed: `getTransformForBounds`, `getRectOfNodes`, `project`, `getMarkerEndId`,
  `updateEdge`.

## Step 3 - report what you checked

In the summary of any React Flow change, list the pages you opened (URL or `rf "<page>"`)
next to the APIs you used. If you used a React Flow API with no page behind it, that is a bug
in your work — go look it up.

## This project's constraints

- TanStack Start does SSR. A React Flow canvas is not automatically SSR-safe: read the SSR
  guide (tier 1) **and** `.pi/skills/tanstack-start-best-practices/` before deciding between
  explicit node `width`/`height`/`handles` and a client-only mount.
- Tailwind v4 + CSS-first theme in `src/styles.css`; dark mode via
  `src/components/theme-provider.tsx`. React Flow has its own `colorMode` prop and CSS
  variables — check the theming page before writing overrides, and reuse the project `cn()`.
- Flow UI primitives already exist as shadcn components (`## UI`, tier 1). Read that section,
  plus `.pi/skills/shadcn/`, before hand-rolling a node shell, handle, or edge.
- Keep the flow components under `src/features/<feature>/`, per the existing layout.
