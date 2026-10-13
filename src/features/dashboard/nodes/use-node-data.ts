import { useState, useCallback } from 'react'
import { useReactFlow } from '@xyflow/react'
import type { NodeData } from './nodeRegistry'

export function useNodeData<T extends NodeData>(id: string, initialData: T) {
  const [nodeData, setNodeData] = useState(initialData)

  const { updateNodeData } = useReactFlow()

  const updateNode = useCallback(
    (newData: Partial<T>) => {
      setNodeData((prev) => ({ ...prev, newData }))
      updateNodeData(id, (prev) => ({ ...prev, newData }))
    },
    [id, updateNodeData],
  )

  return [nodeData, updateNode] as const
}
