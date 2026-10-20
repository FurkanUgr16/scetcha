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
  modelsForNode,
  nodeRegistry,
  type NodeCategory,
  type NodeDef,
  type NodeInput,
  type NodesType,
  type NodeType,
} from '../nodes/nodeRegistry'
import { useNodeData } from '../nodes/use-node-data'
import {
  modelInputs,
  type Duration,
  type ModelOptions,
  type SupportedModelId,
} from '../models/index'

import { NodeImageUpload } from '../nodes/components/node-image-upload'

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'

import { Field, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Slider } from '#/components/ui/slider'
import { Switch } from '#/components/ui/switch'
import { Textarea } from '#/components/ui/textarea'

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

/** Human label for every option set a model is allowed to declare in `models.ts`. */
const INPUT_LABEL: Record<keyof ModelOptions, string> = {
  aspectRatio: 'Aspect ratio',
  resolution: 'Resolution',
  quality: 'Quality',
  duration: 'Duration',
  mode: 'Mode',
  hasAudio: 'Audio',
  isVideoInput: 'Video input',
}

/**
 * What an AI node runs with, held on the node itself (`data.inputs`) so it survives
 * a reload: which of its provider's models it runs, the values that model declares
 * as inputs (aspect ratio, resolution, quality, duration, audio — whatever
 * `models.ts` lists for it), the prompt that tells the AI what the target output
 * should be, and the reference image to change.
 *
 * The option controls are generated from the selected model rather than written per
 * node, so a model added to `models.ts` appears here untouched. Each control shows
 * `modelInputs`' answer — the stored value where the model offers that value, its
 * own first option where it does not — so switching model never leaves the editor
 * showing an option the new model cannot take, and nothing is written until the
 * user changes something: selecting a node does not mutate it.
 *
 * The node type is one (output, provider) pair, so this lists — and only lists —
 * that provider's models of that output: the Google Image node offers the Google
 * image models, the Google Video node the Google video models.
 */
function AINodeField({ node }: { node: NodesType }) {
  const [data, updateNode] = useNodeData(node.id, node.data)

  // `node.type` is React Flow's `string`; the registry is what makes it a node type.
  const models = node.type ? modelsForNode(node.type as NodeType) : []
  const stored = data.inputs
  // The model the node holds, else the one its type started with (`AddNode` seeds
  // it from the registry; a board saved before that gets the first of the list).
  // `.at(0)` rather than `[0]`: an unknown node type owns no models at all, and an
  // out-of-range `at` says so in its type where `[0]` pretends it cannot happen.
  const model =
    models.find((item) => item.id === stored?.modelId) ?? models.at(0)

  // A node that owns no models has nothing to configure here.
  if (!model) return null

  const options: ModelOptions = model.input
  const inputs = modelInputs(model, stored)

  /**
   * Merge one patch into the node's inputs. `updateNodeData` merges at the `data`
   * level only, so the whole object goes back — and with this node's model in it,
   * which is the one thing the panel cannot be wrong about.
   */
  const set = (patch: NodeInput) =>
    updateNode({ inputs: { ...stored, ...patch, modelId: model.id } })

  /**
   * Write one generated field. `key` is one this model declares in `input`, which is
   * the very constraint `SupportedModelInput` mirrors — the loop reads it off the
   * model at runtime, so TS lets the pair through together.
   */
  const setInput = (key: keyof ModelOptions, value: unknown) =>
    set({ [key]: value })

  /** A Select over one option set — the shape of most of what models declare. */
  const select = <T extends string | number>(
    key: keyof ModelOptions,
    allowed: readonly T[],
    value: T,
  ) => {
    const seconds = (item: T) =>
      typeof item === 'number' ? `${item}s` : String(item)

    return (
      <Field key={key}>
        <FieldLabel htmlFor={`${node.id}-${key}`}>
          {INPUT_LABEL[key]}
        </FieldLabel>
        <Select
          items={allowed.map((item) => ({ value: item, label: seconds(item) }))}
          value={value}
          onValueChange={(next: T | null) => {
            if (next !== null) setInput(key, next)
          }}
        >
          <SelectTrigger id={`${node.id}-${key}`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="bottom">
            <SelectGroup>
              {allowed.map((item) => (
                <SelectItem key={String(item)} value={item}>
                  {seconds(item)}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    )
  }

  return (
    <FieldGroup className="gap-3">
      <Field>
        <FieldLabel htmlFor={`${node.id}-model`}>Model</FieldLabel>
        <Select
          items={models.map((item) => ({ value: item.id, label: item.label }))}
          value={model.id}
          onValueChange={(modelId: string | null) => {
            if (modelId) set({ modelId: modelId as SupportedModelId })
          }}
        >
          <SelectTrigger id={`${node.id}-model`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="bottom">
            <SelectGroup>
              {models.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      {/* The instruction itself: what the AI should make of the reference image. */}
      <Field>
        <FieldLabel htmlFor={`${node.id}-prompt`}>Prompt</FieldLabel>
        <Textarea
          id={`${node.id}-prompt`}
          rows={4}
          value={inputs.prompt ?? ''}
          placeholder="What should the output look like?"
          onChange={({ target }) => set({ prompt: target.value })}
        />
      </Field>

      {/* One control per option this model declares, in the order it declares them:
          a duration, then a flag (a Switch), then the lists of values (a Select). */}
      {(
        Object.entries(options) as [
          key: keyof ModelOptions,
          option: ModelOptions[keyof ModelOptions],
        ][]
      ).map(([key, option]) => {
        if (!option) return null

        // Duration is the odd one out: the model lists the lengths it takes or
        // declares a range of them, and the seconds it runs for is what gets billed.
        if (key === 'duration') {
          const duration = option as Duration
          return 'values' in duration ? (
            select(key, duration.values, inputs.duration ?? duration.values[0])
          ) : (
            <Field key={key} orientation="horizontal">
              <FieldLabel>{INPUT_LABEL[key]}</FieldLabel>
              <Slider
                min={duration.min}
                max={duration.max}
                step={1}
                value={inputs.duration ?? duration.min}
                onValueChange={(seconds) => setInput(key, seconds)}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground tabular-nums">
                {inputs.duration ?? duration.min}s
              </span>
            </Field>
          )
        }

        if (typeof option === 'boolean') {
          return (
            <Field key={key} orientation="horizontal">
              <FieldLabel htmlFor={`${node.id}-${key}`}>
                {INPUT_LABEL[key]}
              </FieldLabel>
              <Switch
                id={`${node.id}-${key}`}
                checked={Boolean(inputs[key])}
                onCheckedChange={(checked) => setInput(key, checked)}
              />
            </Field>
          )
        }

        // Every other option set is a list of values to choose one from. The cast:
        // duration is spoken for above and `Array.isArray` cannot narrow a
        // `readonly` list, so this is the only shape left.
        const allowed = option as readonly (string | number)[]

        return select(key, allowed, String(inputs[key] ?? allowed[0]))
      })}

      <Field>
        <FieldLabel>Reference image</FieldLabel>
        <NodeImageUpload
          label="Upload reference image"
          value={inputs.additionalInput}
          onChange={(additionalInput) => set({ additionalInput })}
        />
      </Field>
    </FieldGroup>
  )
}

/** The Image Node's whole setting: the file it hands to the board. */
function ImageNodeField({ node }: { node: NodesType }) {
  const [data, updateNode] = useNodeData(node.id, node.data)

  return (
    <NodeImageUpload
      value={data.output}
      onChange={(output) => updateNode({ output })}
    />
  )
}

/**
 * The inspector for the selected node: the settings of whichever node is selected,
 * or — when nothing is — `Empty`, which is what a fresh board opens on.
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

  return (
    <div className="flex flex-col gap-3 p-3">
      {node.type === 'image-node' ? (
        <ImageNodeField node={node} />
      ) : (
        <AINodeField node={node} />
      )}
    </div>
  )
}

function AddNode() {
  const { addNodes, getViewport } = useReactFlow<NodesType>()

  const width = useStore((w) => w.width)
  const height = useStore((h) => h.height)

  const add = (def: NodeDef) => {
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
      type: def.type,
      // The registry's model goes in at once, so the node knows which model it
      // means before the editor is ever opened. A tool node names no model.
      data: {
        type: def.type,
        inputs: 'modelId' in def ? { modelId: def.modelId } : undefined,
        output: [],
      },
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
                  onClick={() => add(def)}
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
