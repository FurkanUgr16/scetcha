import { Textarea } from '#/components/ui/textarea'
import { useReactFlow, Position, type NodeProps } from '@xyflow/react'
import { memo, useCallback, useState, useEffect } from 'react'
import { Type as TypeIcon } from 'lucide-react'
import {
  BaseNode,
  BaseNodeContent,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
} from '#/components/base-node'
import { BaseHandle } from '#/components/base-handle'

export const TextInputNode = memo(({ id, data }: NodeProps) => {
  const { updateNodeData } = useReactFlow()
  const [prompt, setPrompt] = useState((data?.prompt as string) || '')

  useEffect(() => {
    setPrompt((data?.prompt as string) || '')
  }, [data?.prompt])

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      setPrompt(event.target.value)
    },
    [],
  )

  const handleBlur = useCallback(() => {
    if (prompt !== data?.prompt) {
      updateNodeData(id, { prompt })
    }
  }, [id, prompt, data?.prompt, updateNodeData])

  return (
    <BaseNode>
      <BaseNodeHeader>
        <BaseNodeHeaderTitle>Text</BaseNodeHeaderTitle>
      </BaseNodeHeader>
      <BaseNodeContent>
        <Textarea
          value={prompt}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="enter any prompt..."
          className="nodrag text-sm resize-none min-h-24"
        />
        <BaseHandle
          type="source"
          position={Position.Right}
          id={'main'}
          // React Flow'un / BaseHandle'ın varsayılan boyutlarını ezip ikonu merkeze hizalıyoruz
          className="!w-8 !h-8 !bg-background !border-2 !border-border flex items-center justify-center !-right-6 !top-4  transition-colors hover:!border-primary"
        >
          <TypeIcon className="w-4 h-4 text-muted-foreground pointer-events-none" />
        </BaseHandle>
      </BaseNodeContent>
    </BaseNode>
  )
})

TextInputNode.displayName = 'TextInputNode'
