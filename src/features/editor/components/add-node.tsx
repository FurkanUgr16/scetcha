import { Button } from '#/components/ui/button'
import { NodeType } from '#/generated/prisma/enums'
import { Type, Upload, Video, type LucideIcon } from 'lucide-react'
import { createId } from '@paralleldrive/cuid2'
import { useReactFlow } from '@xyflow/react'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '#/components/ui/dropdown-menu'
import { Image } from 'lucide-react'

type AddNodeProps = {
  icon: LucideIcon | string
  type: NodeType
  label?: string
  className?: string
}

const AddNode = ({ icon: Icon, type, label, className }: AddNodeProps) => {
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
      size={'default'}
      className="rounded-xl hover:bg-secondary"
    >
      {typeof Icon === 'string' ? (
        <div className="flex items-center justify-center gap-2">
          <img src={Icon} width={20} height={20} className={className} />
          <span>{label}</span>
        </div>
      ) : (
        <Icon className="w-5 h-5" />
      )}
    </Button>
  )
}

export const TextNode = () => {
  return <AddNode icon={Type} type={NodeType.TEXT_INPUT} />
}

export const ReferenceImages = () => {
  return <AddNode icon={Upload} type={NodeType.REFERENCE_IMAGES} />
}

export const ImageModels = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-xl">
          <Image className="w-5 h-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-full">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Image Models</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <AddNode
              icon={'/logos/google-logo.svg'}
              type={NodeType.GOOGLE_IMAGE_OUTPUT}
              label="Google Models"
            />
          </DropdownMenuItem>
          <DropdownMenuItem>
            <AddNode
              icon={'/logos/openai-logo.svg'}
              type={NodeType.OPENAI_IMAGE_OUTPUT}
              label="OpenAI Models"
              className="dark:invert"
            />
          </DropdownMenuItem>
          <DropdownMenuItem>
            <AddNode
              icon={'/logos/kling-logo.svg'}
              type={NodeType.KLING_IMAGE_OUTPUT}
              label="Kling Models"
              className="dark:invert"
            />
          </DropdownMenuItem>
          <DropdownMenuItem>
            <AddNode
              icon={'/logos/xai-logo.svg'}
              type={NodeType.XAI_IMAGE_OUTPUT}
              label="XAI Models"
              className="dark:invert"
            />
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export const VideoModels = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-xl">
          <Video className="w-5 h-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-full">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Video Models</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <AddNode
              icon={'/logos/google-logo.svg'}
              type={NodeType.GOOGLE_VIDEO_OUTPUT}
              label="Google Models"
            />
          </DropdownMenuItem>
          <DropdownMenuItem>
            <AddNode
              icon={'/logos/bytedance-logo.svg'}
              type={NodeType.BYTEDANCE_VIDEO_OUTPUT}
              label="Bytedance Models"
            />
          </DropdownMenuItem>
          <DropdownMenuItem>
            <AddNode
              icon={'/logos/kling-logo.svg'}
              type={NodeType.KLING_VIDEO_OUTPUT}
              label="Kling Models"
              className="dark:invert"
            />
          </DropdownMenuItem>
          <DropdownMenuItem>
            <AddNode
              icon={'/logos/alibaba-logo.svg'}
              type={NodeType.ALIBABA_VIDEO_OUTPUT}
              label="Alibaba Models"
              className="dark:invert"
            />
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
