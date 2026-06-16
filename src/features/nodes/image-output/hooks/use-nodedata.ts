import { useReactFlow } from '@xyflow/react'
import { useState, useCallback } from 'react'

export const useNodeData = <T>(id: string, initialData: T) => {
  const { updateNodeData } = useReactFlow()
  const [data, setData] = useState<T>(initialData)

  const updateData = useCallback(
    (newData: Partial<T>) => {
      setData((prevData) => ({ ...prevData, ...newData }))
      updateNodeData(id, { ...data, ...newData })
    },
    [id, updateNodeData],
  )

  return [data, updateData] as const
}
