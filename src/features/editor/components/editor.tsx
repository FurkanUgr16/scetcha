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
  MiniMap,
  Panel,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useTheme } from '#/components/theme-provider'
import { useCredits } from '#/features/dashboard/hooks/use-credits'
import { Spinner } from '#/components/ui/spinner'
import { useSuspenseProjectById } from '#/features/dashboard/hooks/use-projects'

export const Editor = ({ projectId }: { projectId: string }) => {
  const { data: workflow } = useSuspenseProjectById(projectId)
  const { theme } = useTheme()
  const [nodes, setNodes] = useState<Node[]>(workflow.nodes)
  const [edges, setEdges] = useState<Edge[]>(workflow.edges)
  const [mounted, setMounted] = useState(false)
  const { data: credits, isLoading: creditLoading } = useCredits()

  useEffect(() => {
    setMounted(true)
  }, [])

  const onNodesChange = useCallback(
    (changes: NodeChange[]) =>
      setNodes((nodeSnapshot) => applyNodeChanges(changes, nodeSnapshot)),
    [],
  )

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) =>
      setEdges((edgeSnapshot) => applyEdgeChanges(changes, edgeSnapshot)),
    [],
  )

  const onConnect = useCallback(
    (changes: Connection) =>
      setEdges((edgeSnapshot) => addEdge(changes, edgeSnapshot)),
    [],
  )

  return (
    <div className="size-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        proOptions={{
          hideAttribution: true,
        }}
        colorMode={mounted ? theme : 'light'}
      >
        <Background />
        <MiniMap />
        <Panel position="top-right">
          {creditLoading ? (
            <Spinner className="animate-spin" />
          ) : (
            `Current Credits: ${credits?.result?.items?.[0].balance || 0}`
          )}
        </Panel>
      </ReactFlow>
    </div>
  )
}
