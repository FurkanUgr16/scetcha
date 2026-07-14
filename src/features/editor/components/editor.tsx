import { useState, useCallback, useEffect } from 'react'
import {
  ReactFlow,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Background,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
  useReactFlow,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useTheme } from '#/components/theme-provider'
import { useSuspenseProjectById } from '#/features/dashboard/hooks/use-projects'
import { editorAtom } from '#/features/nodes/store/atom'
import { useSetAtom } from 'jotai'
import { nodeComponents } from '#/features/nodes/nodeComponents'
import { Controls } from './controls'
import { useDebouncedCallback } from 'use-debounce'
import { useUpdateProject } from '#/features/dashboard/hooks/use-projects'
import { useAtomValue } from 'jotai'
import type { NodeType } from '#/generated/prisma/enums'
import { toast } from 'sonner'
import { EditorHeader } from './editor-header'
import EditorUserSettings from './editor-user-settings'
import { useRealtime } from 'inngest/react'
import { projectExecutionChannel } from '#/inngest/channels/project-execution'
import { fetchProjectRealTime } from '#/features/nodes/lib/realtime'
import { useRef } from 'react'
import { useCreditsMutation } from '#/features/dashboard/hooks/use-credits'

export const Editor = ({ projectId }: { projectId: string }) => {
  const { data: project } = useSuspenseProjectById(projectId)
  const { theme } = useTheme()
  const [nodes, setNodes] = useState<Node[]>(project.nodes)
  const [edges, setEdges] = useState<Edge[]>(project.edges)
  const [mounted, setMounted] = useState(false)
  const [activeTool, setActiveTool] = useState<'select' | 'pan'>('select')
  const [isSaved, setIsSaved] = useState(false)
  const channel = projectExecutionChannel({ projectId })
  const invalidateCredits = useCreditsMutation()

  const updateProject = useUpdateProject()
  const editor = useAtomValue(editorAtom)

  const debounced = useDebouncedCallback(async () => {
    if (!editor) {
      toast.error('Editor instance is not ready yet')
      return
    }

    const nodes = editor.getNodes()
    const edges = editor.getEdges()

    try {
      await updateProject.mutateAsync({
        id: projectId,
        nodes: nodes.map((node) => ({
          id: node.id,
          position: node.position,
          type: node.type as NodeType,
          data: node.data || {},
        })),
        edges: edges.map((edge) => ({
          source: edge.source,
          sourceHandle: edge.sourceHandle || 'main',
          target: edge.target,
          targetHandle: edge.targetHandle || 'main',
        })),
      })
      setIsSaved(true)
    } catch (error) {
      toast.error((error as Error).message)
      setIsSaved(false)
    }
  }, 1500)

  const setEditorInstance = useSetAtom(editorAtom)

  const { updateNodeData } = useReactFlow()
  const lastMessageRef = useRef<string | null>(null)

  const { messages } = useRealtime({
    channel,
    topics: ['status'],
    token: () => fetchProjectRealTime({ data: { projectId } }),
  })

  useEffect(() => {
    const latest = messages.byTopic.status
    if (!latest) return
    const messageKey = `${latest.data.nodeId}-${latest.data.status}-${latest.data.imageUrl ?? ''}`

    if (lastMessageRef.current === messageKey) return
    lastMessageRef.current = messageKey

    const { nodeId, status, error, imageUrl } = latest.data
    updateNodeData(nodeId, {
      generationStatus: status,
      ...(imageUrl ? { imageUrl } : {}),
      ...(error ? { error } : {}),
    })
    if (status === 'COMPLETED') {
      invalidateCredits()
    }
  }, [messages, updateNodeData, invalidateCredits])

  useEffect(() => {
    setMounted(true)
  }, [])

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setNodes((nodeSnapshot) => applyNodeChanges(changes, nodeSnapshot))
      setIsSaved(false)
      debounced()
    },
    [debounced],
  )

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setEdges((edgeSnapshot) => applyEdgeChanges(changes, edgeSnapshot))
      setIsSaved(false)
      debounced()
    },
    [debounced],
  )

  const onConnect = useCallback(
    (changes: Connection) => {
      setEdges((edgeSnapshot) => addEdge(changes, edgeSnapshot))
      setIsSaved(false)
      debounced()
    },
    [debounced],
  )

  return (
    <div className="size-full">
      <ReactFlow
        fitView
        fitViewOptions={{
          padding: 0.4,
          maxZoom: 0.8,
        }}
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeComponents}
        onInit={setEditorInstance}
        panOnDrag={activeTool === 'pan'}
        snapGrid={[10, 10]}
        snapToGrid
        panOnScroll
        selectionOnDrag={activeTool === 'select'}
        proOptions={{
          hideAttribution: true,
        }}
        colorMode={mounted ? theme : 'light'}
      >
        <Background />
        <EditorUserSettings
          isSaved={isSaved}
          isSaving={updateProject.isPending}
          projectId={projectId}
        />
        <Controls activeTool={activeTool} setActiveTool={setActiveTool} />
        <EditorHeader projectId={projectId} />
      </ReactFlow>
    </div>
  )
}
