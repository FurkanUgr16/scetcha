/**
 * The drawing surface of a project, rendered in the wide (left) panel of
 * `Projects`.
 *
 * React Flow (`@xyflow/react` v12) owns the surface: viewport (pan/zoom), dot
 * grid, minimap and zoom controls are the library's built-ins, and nodes/edges
 * are plain local state — drag, select, connect and delete all work, but nothing
 * is persisted yet. There are no custom node types (and no relational/schema
 * node) here on purpose: that is the next change, and it needs the flow to be
 * controlled state, which it already is (`useNodesState`/`useEdgesState`).
 *
 * `projectId` keys the board. Navigating between two projects reuses this same
 * route component, so without the key the in-memory board of the project you
 * left would still be on screen for the one you opened.
 *
 * Client-only on purpose (`ssr-hydration-safety`). React Flow 12 *can* render on
 * the server, but only for nodes that declare `width`/`height` (and handle
 * positions) up front, and its `colorMode` resolves `prefers-color-scheme`
 * during render — a value the server cannot know, so the root element would
 * hydrate with a different class than the one that was sent. The `mounted` gate
 * keeps the first client render identical to the server render (the blank panel
 * below) and lets React Flow mount afterwards, when the resizable panel it lives
 * in actually has a size to measure.
 */
import {
  ReactFlowProvider,
  Background,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type OnConnect,
} from '@xyflow/react'
import { useEffect, useState } from 'react'

import { useTheme } from '#/components/theme-provider'

/**
 * Dummy board — enough nodes and connections to see the canvas do its job
 * (drag, pan, zoom, minimap, `fitView`) before anything is persisted. Real
 * default nodes put the target handle on top and the source handle on the
 * bottom, hence the downward layout. Swapping in a project's stored flow means
 * replacing these two arrays and nothing else.
 */
const INITIAL_NODES: Node[] = [
  { id: 'sketch', position: { x: 0, y: 0 }, data: { label: 'Sketch' } },
  { id: 'note-a', position: { x: -140, y: 150 }, data: { label: 'Note A' } },
  { id: 'note-b', position: { x: 140, y: 150 }, data: { label: 'Note B' } },
  { id: 'ship', position: { x: 0, y: 300 }, data: { label: 'Ship' } },
]

const INITIAL_EDGES: Edge[] = [
  { id: 'sketch-note-a', source: 'sketch', target: 'note-a' },
  { id: 'sketch-note-b', source: 'sketch', target: 'note-b' },
  { id: 'note-a-ship', source: 'note-a', target: 'ship' },
  { id: 'note-b-ship', source: 'note-b', target: 'ship' },
]

export function Canvas({ projectId }: { projectId: string }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) {
    return <div className="size-full bg-background" />
  }

  return <ProjectFlow key={projectId} />
}

/**
 * The flow itself. Separate from `Canvas` so the mount gate above can withhold
 * it entirely: `Canvas` is what the server renders, this is what appears once
 * the board has a measured panel to live in.
 */
function ProjectFlow() {
  const { theme } = useTheme()
  const [nodes, , onNodesChange] = useNodesState(INITIAL_NODES)
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_EDGES)

  const onConnect: OnConnect = (connection) =>
    setEdges((current) => addEdge(connection, current))

  return (
    <ReactFlowProvider>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        colorMode={theme}
        fitView
        fitViewOptions={{
          padding: 0.4,
          maxZoom: 0.8,
        }}
        proOptions={{
          hideAttribution: true,
        }}
      >
        <Background />
      </ReactFlow>
    </ReactFlowProvider>
  )
}
