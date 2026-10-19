import { useState } from 'react'
import { Button } from '#/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import { Spinner } from '#/components/ui/spinner'
import { ResizablePanel } from '#/components/ui/resizable'
import { IconPlayerPlay } from '@tabler/icons-react'
import { useReactFlow, useStore } from '@xyflow/react'
import { cn } from '#/lib/utils'
import {
  nodeRegistry,
  type NodeCategory,
  type NodeDef,
  type NodesType,
  type NodeType,
} from '../nodes/nodeRegistry'

import { NodeImageUpload } from '../nodes/components/node-image-upload'

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

/**
 * Right-hand inspector for a project, rendered in the narrow panel of
 * `Projects`.
 *
 * Placeholder on purpose: what belongs here (layers, properties, assets) is not
 * built yet, so it renders its own name rather than invented UI. It takes no
 * props and sets no width of its own — the panel around it is sized by
 * `Projects`, which keeps the resizable constraints in one place.
 */

const sections: { category: NodeCategory; label: string }[] = [
  { category: 'image', label: 'Image Nodes' },
  { category: 'image-node', label: 'Tool Nodes' },
  { category: 'video', label: 'Video Nodes' },
]

type NodeIconProps = {
  def: NodeDef
  running?: boolean
  className?: string
}

function NodeIcon({ running, def, className }: NodeIconProps) {
  const Icon = def.icon

  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center',

        className,
      )}
    >
      {running ? (
        <Spinner className="size-3.5" />
      ) : (
        <Icon className="size-3.5" />
      )}
    </span>
  )
}

function Section({
  title,
  icon,
  children,
  className,
}: {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex min-h-0 flex-1 flex-col', className)}>
      <div className="flex items-center gap-2 border-y border-border bg-card px-3 py-1.5 text-sm font-semibold">
        {icon}
        {title}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  )
}

/**
 * The inspector for the selected node.
 *
 * Only the Image Node has settings today — the image it uploads — so every other
 * node says so rather than showing invented controls. `Empty` is the "nothing is
 * selected" state, which is what a fresh board opens on.
 */
function Editor({ node }: { node: NodesType | undefined }) {
  if (!node) {
    return (
      <Empty className="border-0">
        <EmptyHeader>
          <EmptyTitle>Select a node</EmptyTitle>
          <EmptyDescription>
            Click a node on the canvas to edit it.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  if (node.type !== 'image-node') {
    return (
      <Empty className="border-0">
        <EmptyHeader>
          <EmptyTitle>No settings yet</EmptyTitle>
          <EmptyDescription>
            {node.type} nodes are configured on the canvas for now.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-3 p-3">
      <NodeImageUpload id={node.id} data={node.data} />
    </div>
  )
}

function AddNode() {
  const { addNodes, getViewport } = useReactFlow<NodesType>()

  const width = useStore((w) => w.width)
  const height = useStore((h) => h.height)

  const add = (type: NodeType) => {
    const { x, y, zoom } = getViewport()

    // Pane px -> flow coords: a flow point `p` is drawn at `p * zoom + x` (see the
    // `translate(...) scale(...)` viewport transform), so the inverse is
    // `(pane - x) / zoom`. Centre of the visible canvas, jittered in pane px so a
    // second add doesn't land exactly on top of the first node.
    const position = {
      x: (width / 2 + Math.random() * 120 - x) / zoom,
      y: (height / 2 + Math.random() * 120 - y) / zoom,
    }

    addNodes({
      id: crypto.randomUUID(),
      position,
      type,
      data: { type, inputs: [], output: [] },
    })
  }

  return (
    <Section title="Toolbar">
      <Accordion
        defaultValue={sections.map((s) => s.label)}
        className="px-3 py-2"
      >
        {sections.map((section) => (
          <AccordionItem
            key={section.category}
            value={section.label}
            className="not-last:border-b-0"
          >
            <AccordionTrigger className="py-2 text-xs font-medium text-muted-foreground hover:no-underline">
              {section.label}
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-0.5">
              {nodeRegistry[section.category].map((def) => (
                <Button
                  key={def.type}
                  variant="ghost"
                  onClick={() => add(def.type)}
                  className="justify-start gap-2.5 px-1.5 text-xs"
                >
                  <NodeIcon def={def} />
                  <span className="text-muted-foreground">{def.modelName}</span>
                </Button>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  )
}

function RunButton({ projectId }: { projectId: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            size={'icon-sm'}
            onClick={() => {
              console.log(`Running ${projectId}`)
            }}
          >
            <div className="flex items-center gap-2">
              <IconPlayerPlay />
            </div>
          </Button>
        }
      />
      <TooltipContent>Run Workflow</TooltipContent>
    </Tooltip>
  )
}

export function RightSidebar({ projectId }: { projectId: string }) {
  const [tab, setTab] = useState<'toolbar' | 'editor'>('toolbar')

  const selected = useStore((s) => s.nodes.find((n) => n.selected)) as
    NodesType | undefined

  const [prevSelectedId, setPrevSelectedId] = useState(selected?.id)

  if (selected && selected.id !== prevSelectedId) {
    setPrevSelectedId(selected.id)
    setTab('editor')
  }

  return (
    <ResizablePanel
      className="bg-background"
      defaultSize="16rem"
      minSize="14rem"
      maxSize="36rem"
      groupResizeBehavior="preserve-pixel-size"
    >
      <Tabs value={tab} onValueChange={setTab} className="size-full gap-6">
        <div className="flex items-center justify-between border-b border-border p-2">
          <span className="text-muted-foreground text-xs border border-bg p-2.5">
            Credits: 2500
          </span>
          <RunButton projectId={projectId} />
        </div>

        <TabsList className="m-2 w-fit bg-background">
          <TabsTrigger className={'flex-none'} value={'toolbar'}>
            Toolbar
          </TabsTrigger>
          <TabsTrigger className={'flex'} value={'editor'}>
            Editor
          </TabsTrigger>
        </TabsList>
        <TabsContent className={'flex min-h-0 flex-col'} value={'toolbar'}>
          <AddNode />
        </TabsContent>
        <TabsContent className={'flex min-h-0 flex-col'} value={'editor'}>
          <Editor node={selected} />
        </TabsContent>
      </Tabs>
    </ResizablePanel>
  )
}
