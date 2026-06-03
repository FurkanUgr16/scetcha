import { Button } from '#/components/ui/button'
import { NodeType } from '#/generated/prisma/enums'
import { Type, Upload, type LucideIcon } from 'lucide-react'
import { createId } from '@paralleldrive/cuid2'
import { useReactFlow } from '@xyflow/react'
import { Suspense } from 'react'
import { Spinner } from '#/components/ui/spinner'

type AddNodeProps = {
  icon: LucideIcon
  type: NodeType
}

const AddNode = ({ icon: Icon, type }: AddNodeProps) => {
  const { setNodes, screenToFlowPosition } = useReactFlow()

  const handleAddNode = () => {
    const centerX = window.innerWidth / 2
    const centerY = window.innerHeight / 2

    const position = screenToFlowPosition({
      x: centerX + (Math.random() + 0.5) * 50,
      y: centerY + (Math.random() + 0.5) * 50,
    })

    const newNode = {
      id: createId(),
      data: {},
      position,
      type,
    }

    setNodes((node) => [...node, newNode])
  }

  return (
    <Button
      onClick={handleAddNode}
      variant="ghost"
      size="icon"
      className="rounded-xl hover:bg-secondary"
    >
      <Icon className="w-5 h-5" />
    </Button>
  )
}

export const TextNode = () => {
  return <AddNode icon={Type} type={NodeType.TEXT_INPUT} />
}

export const ReferenceImages = () => {
  return (
    <Suspense fallback={<Spinner className="animate-spin" />}>
      <AddNode icon={Upload} type={NodeType.REFERENCE_IMAGES} />
    </Suspense>
  )
}
