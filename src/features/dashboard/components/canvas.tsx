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
  Background,
  ReactFlow,
  addEdge,
  applyNodeChanges,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type NodeChange,
} from '@xyflow/react'
import { useEffect, useState, useCallback } from 'react'
import { nodeComponents } from '../nodes/components/node-component'
import type { NodesType } from '../nodes/nodeRegistry'
import { useGetProjectById } from '../project/hooks/use-projects'
import { useTheme } from '#/components/theme-provider'

/**
 * Dummy board — enough nodes and connections to see the canvas do its job
 * (drag, pan, zoom, minimap, `fitView`) before anything is persisted. Real
 * default nodes put the target handle on top and the source handle on the
 * bottom, hence the downward layout. Swapping in a project's stored flow means
 * replacing these two arrays and nothing else.
 */

export function Canvas({ projectId }: { projectId: string }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) {
    return <div className="size-full bg-background" />
  }

  return <ProjectFlow projectId={projectId} key={projectId} />
}

/**
 * The flow itself. Separate from `Canvas` so the mount gate above can withhold
 * it entirely: `Canvas` is what the server renders, this is what appears once
 * the board has a measured panel to live in.
 */
function ProjectFlow({ projectId }: { projectId: string }) {
  const { data: project } = useGetProjectById(projectId)

  const { theme } = useTheme()
  // `workflow` is a nullable jsonb, so a brand new project has no graph at all:
  // `?? []` is the empty board. The explicit generics keep the state in React
  // Flow's own render types (`NodesType`/`Edge`) rather than the narrower
  // persisted `Pick`s, so `measured`/`selected`/`dragging` stay available.
  const [nodes, _, onNodesChange] = useNodesState<NodesType>(
    project.workflow?.nodes ?? [],
  )
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(
    project.workflow?.edges ?? [],
  )

  const onConnect = useCallback((changes: Connection) => {
    setEdges((edgesSnapshots) => addEdge(changes, edgesSnapshots))
  }, [])

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      colorMode={theme}
      fitView
      nodeTypes={nodeComponents}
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
  )
}
