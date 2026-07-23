import { useReactFlow } from '@xyflow/react'
import { useState, useCallback, useEffect } from 'react'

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

  useEffect(() => {
    updateNodeData(id, initialData as Partial<Record<string, unknown>>)
  }, [])

  return [data, updateData] as const
}
