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
  Panel,
  ReactFlow,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
  type EdgeChange,
  type NodeChange,
} from '@xyflow/react'
import { useEffect, useState, useCallback } from 'react'
import {
  IconCloud,
  IconCloudCheck,
  IconCloudExclamation,
  IconHandGrab,
  IconPointer2,
} from '@tabler/icons-react'
import { formatForDisplay, useHotkeys } from '@tanstack/react-hotkeys'
import { Button } from '#/components/ui/button'
import { Kbd } from '#/components/ui/kbd'
import { Spinner } from '#/components/ui/spinner'
import { nodeComponents } from '../nodes/components/node-component'
import { toWorkflow } from '../project/workflow'
import type { NodesType } from '../nodes/nodeRegistry'
import {
  useGetProjectById,
  useUpdateProject,
} from '../project/hooks/use-projects'
import { useTheme } from '#/components/theme-provider'
import { useDebouncedCallback } from 'use-debounce'
import { toast } from '#/components/ui/toast'

// The save mutation — and the save badge's isPending/isSuccess/isError flags —
// are handed in rather than created here: Query 5 keeps mutation state per
// `useMutation()` instance, so a hook call in the sibling sidebar could never
// see a save started by the board (`UpdateProjectMutation` points at the
// component that owns it).
export function Canvas({ projectId }: { projectId: string }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) {
    return <div className="size-full bg-background" />
  }

  return <ProjectFlow projectId={projectId} />
}

/**
 * Save state of the board, floated over the canvas in the `<Panel>` below.
 * The four cloud icons are the whole UI: spinner while the debounced save is in
 * flight, then cloud / cloud-check / cloud-exclamation for idle / saved / failed.
 */
function SaveIcon({
  isSaving,
  isSaved,
  isError,
}: {
  isSaving: boolean
  isSaved: boolean
  isError: boolean
}) {
  return (
    <div>
      {isSaving ? (
        <Spinner className="animate-spin size-5 text-muted-foreground" />
      ) : isSaved && !isError ? (
        <IconCloudCheck className="size-5 text-green-500" />
      ) : isError ? (
        <IconCloudExclamation className="size-5 text-destructive" />
      ) : (
        <IconCloud className="size-5 text-primary-foreground" />
      )}
    </div>
  )
}

/**
 * How the viewport is moved: `scroll` is the design-tool setup (wheel pans,
 * left-drag selects, middle/right-drag pans), `drag` is React Flow's own
 * default (left-drag pans, wheel zooms).
 */
type PanMode = 'scroll' | 'drag'

/** The two tools, in button order. `hotkey` is what is registered *and* shown. */
const PAN_MODES = [
  { mode: 'scroll', hotkey: 'V', icon: IconPointer2, label: 'Pan on scroll' },
  { mode: 'drag', hotkey: 'H', icon: IconHandGrab, label: 'Pan on drag' },
] as const

/**
 * The mode switch, bottom-right of the canvas: two buttons that mirror the
 * `V` / `H` hotkeys. The hotkeys live here so they are registered exactly as
 * long as the board (and therefore the buttons) is on screen.
 */
function PanModeControls({
  mode,
  onChange,
}: {
  mode: PanMode
  onChange: (mode: PanMode) => void
}) {
  useHotkeys(
    PAN_MODES.map((panMode) => ({
      hotkey: panMode.hotkey,
      callback: () => onChange(panMode.mode),
    })),
  )

  return (
    <div className="flex gap-1 border p-1.5">
      {PAN_MODES.map(({ mode: panMode, hotkey, icon: Icon, label }) => (
        <Button
          key={panMode}
          size="xs"
          variant={mode === panMode ? 'secondary' : 'ghost'}
          aria-pressed={mode === panMode}
          // No Tooltip here on purpose: the native one is enough for a tool switch.
          title={`${label} (${formatForDisplay(hotkey)})`}
          onClick={() => onChange(panMode)}
        >
          <div className="flex items-center gap-2">
            <Icon />
            {/* The binding, formatted by the hotkeys library so the cap can never
                disagree with what `useHotkeys` registers. */}
            <Kbd>{formatForDisplay(hotkey)}</Kbd>
          </div>
        </Button>
      ))}
    </div>
  )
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
  const [nodes, setNodes] = useNodesState<NodesType>(
    project.workflow?.nodes ?? [],
  )
  const [edges, setEdges] = useEdgesState<Edge>(project.workflow?.edges ?? [])
  const updateProject = useUpdateProject()
  // The store holds the *live* board: a node component writes `data` through
  // `updateNodeData` (see `../nodes/use-node-data`), which updates the store and
  // never comes back through `onNodesChange`. Reading `getNodes()`/`getEdges()`
  // is therefore the only way this component sees those writes — both for what
  // it saves and for what it hands back as the `nodes` prop, which React Flow
  // re-adopts every time its identity changes (a stale array here would put the
  // pre-upload data back into the store).
  const { getNodes, getEdges } = useReactFlow<NodesType>()
  // Local to the board on purpose: which tool is active is not part of the
  // persisted `workflow` jsonb.
  const [panMode, setPanMode] = useState<PanMode>('drag')

  const debounced = useDebouncedCallback(async () => {
    try {
      await updateProject.mutateAsync({
        data: {
          projectId,
          workflow: toWorkflow(getNodes(), getEdges()),
        },
      })
    } catch (error) {
      toast.add({
        title: error instanceof Error ? error.message : String(error),
      })
    }
  }, 1500)

  const onNodesChange = useCallback(
    (changes: NodeChange<NodesType>[]) => {
      // Same reason: apply the change to the store's board, not to the state
      // this component happens to be holding.
      setNodes(() => applyNodeChanges(changes, getNodes()))
      debounced()
    },
    [debounced, getNodes],
  )

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setEdges((eds) => applyEdgeChanges(changes, eds))
      debounced()
    },
    [debounced],
  )

  const onConnect = useCallback(
    (changes: Connection) => {
      setEdges((edgesSnapshots) => addEdge(changes, edgesSnapshots))
      debounced()
    },
    [debounced],
  )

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
      // The two modes of `PanModeControls`. In `scroll` mode left-drag draws a
      // selection box instead (`selectionOnDrag`) and only the middle/right
      // buttons pan — the design-tool setup from the React Flow panning guide.
      panOnDrag={panMode === 'drag' ? true : [1, 2]}
      selectionOnDrag={panMode === 'scroll'}
      panOnScroll={panMode === 'scroll'}
      snapGrid={[10, 10]}
      snapToGrid
      proOptions={{
        hideAttribution: true,
      }}
    >
      <Background />
      {/* `<Panel>` is React Flow's own overlay primitive: it is positioned by the
          library inside the flow container, so it tracks the canvas (and not the
          resizable panel around it) and stays put while the viewport pans/zooms.
          `bg-card` so the icon stays legible over nodes. */}
      <Panel position="top-right">
        <SaveIcon
          isSaving={updateProject.isPending}
          isSaved={updateProject.isSuccess}
          isError={updateProject.isError}
        />
      </Panel>
      <Panel position="bottom-right">
        <PanModeControls mode={panMode} onChange={setPanMode} />
      </Panel>
    </ReactFlow>
  )
}
