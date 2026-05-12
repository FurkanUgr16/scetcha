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
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useTheme } from '#/components/theme-provider'

const initialNodes = [
  { id: 'n1', position: { x: 0, y: 0 }, data: { label: 'Node 1' } },
  { id: 'n2', position: { x: 0, y: 100 }, data: { label: 'Node 2' } },
]
const initialEdges = [{ id: 'n1-n2', source: 'n1', target: 'n2' }]

export const Editor = ({ projectId }: { projectId: string }) => {
  const { theme } = useTheme()
  const [nodes, setNodes] = useState<Node[]>(initialNodes)
  const [edges, setEdges] = useState<Edge[]>(initialEdges)
  const [mounted, setMounted] = useState(false)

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
      </ReactFlow>
    </div>
  )
}
