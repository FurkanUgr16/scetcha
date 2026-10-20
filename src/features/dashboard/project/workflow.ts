import type { Edge } from '@xyflow/react'

import type { NodeInput, NodeType, NodesType } from '../nodes/nodeRegistry'

/**
 * The board in the shape the `workflow` jsonb persists.
 *
 * Same field list as `workflowInput` in `./functions`: React Flow carries render
 * state on the live nodes (`measured`, `selected`, `dragging`) and none of it
 * belongs in the row — the validator drops it on the way in, this drops it before
 * it is ever sent. One definition because both the board's debounced save and a
 * node-level write (see `../nodes/use-node-data`) send the whole graph.
 *
 * Takes the live React Flow nodes rather than reading them itself, so the caller
 * decides which snapshot of the board is being saved.
 */
export function toWorkflow(nodes: Array<NodesType>, edges: Array<Edge>) {
  return {
    nodes: nodes.map((node) => ({
      id: node.id,
      position: node.position,
      type: node.type as NodeType,
      data: node.data,
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle,
      targetHandle: edge.targetHandle,
    })),
  }
}

/**
 * The tag one workflow's runs carry — `workflow:<projectId>`.
 *
 * A run cannot tag itself in this SDK version, so the trigger call owns it
 * (`tasks.trigger('execute-workflow', payload, { tags: [workflowTag(id)] })`), and
 * the realtime subscription and the token that authorizes it both read it from here:
 * three places that have to spell the same string, so one place spells it.
 */
export const workflowTag = (projectId: string) => `workflow:${projectId}`

/**
 * A field's reference to another node's output: `{{ someNodeId.title }}`,
 * `{{ someNodeId.items[0].name }}` — the node id is the first path segment, so one
 * pattern covers every node without knowing the graph. Lazy capture + the surrounding
 * `\s*` so the path is handed over trimmed.
 */
const PLACEHOLDER = /\{\{\s*([^{}]+?)\s*\}\}/g

/**
 * `getByPath(outputs, 'n_2.items[0].name')`. Index brackets become segments
 * (`items.0.name`) so one split handles both syntaxes, and a `null`/`undefined` step
 * short-circuits the walk instead of throwing on a half-written path.
 */
function getByPath(target: unknown, path: string) {
  return path
    .replace(/\[\s*(\d+)\s*]/g, '.$1')
    .split('.')
    .filter(Boolean)
    .reduce<unknown>(
      (acc, key) =>
        acc == null ? undefined : (acc as Record<string, unknown>)[key],
      target,
    )
}

/**
 * One field's text, with every `{{ nodeId.path }}` swapped for what that path points
 * at in this run's outputs. A pure read of `outputs` — the caller decides how far the
 * run has got, so a node only ever resolves against outputs already produced.
 *
 * A path that resolves to nothing (`undefined`, `null`, or a path of only whitespace)
 * collapses to the empty string, so a deleted or renamed node id cannot ship a literal
 * `{{ … }}` to a model. Anything else has to fit in a text field, so an object or
 * array goes in as JSON.
 */
export function interpolate(
  text: string,
  outputs: Record<string, unknown>,
): string {
  return text.replace(PLACEHOLDER, (_, path: string) => {
    const value = getByPath(outputs, path)
    if (value == null) return ''
    return typeof value === 'object' ? JSON.stringify(value) : String(value)
  })
}

/**
 * A node's inputs with every text field resolved against this run's outputs — the
 * shape a model is actually called with, since `interpolate` reads one string and
 * `data.inputs` is the flat option object (`prompt`, `additionalInput`, a duration,
 * a flag…).
 *
 * Only text is touched: a number, a flag or a model id has nothing to resolve, so
 * the object keeps its shape and the caller hands it straight to the model. A list
 * field (`additionalInput` of several images) resolves element by element.
 */
export function interpolateInputs(
  inputs: NodeInput | undefined,
  outputs: Record<string, unknown>,
): NodeInput {
  const text = (value: unknown) =>
    typeof value === 'string' ? interpolate(value, outputs) : value

  return Object.fromEntries(
    Object.entries(inputs ?? {}).map(([key, value]) => [
      key,
      Array.isArray(value) ? value.map(text) : text(value),
    ]),
  )
}

/**
 * A media field as a flat list, whether it holds one reference or several.
 *
 * `additionalInput` and `data.output` are both `string | string[]` — one upload or
 * one generated url on one side of that, a run's several urls on the other — and
 * every reader wants the list form.
 */
export function mediaList(value: string | string[] | undefined): string[] {
  return value === undefined ? [] : Array.isArray(value) ? value : [value]
}

/**
 * The reference image(s) a node runs with: the one the user attached to it, plus
 * whatever the nodes wired into it produced.
 *
 * Both halves are stored the same way (`data.inputs.additionalInput` and
 * `data.output` are one `string | string[]` of keys-or-urls), so one flat list
 * covers an upload, a chained run's several urls and a mix of the two. The node's
 * own image leads, then the incoming ones in edge order; a node that has produced
 * nothing contributes nothing, an edge that points away from `nodeId` is not an
 * input, and the same file held by two upstream nodes counts once.
 *
 * Reads `data.output` off the nodes it is given rather than a run's own bookkeeping,
 * so it answers the same question for the stored board and for a run partway through
 * (a run writes each result back onto its node before moving on). Keys stay keys —
 * presigning belongs to whoever sends them somewhere, see `src/trigger/run-workflow`.
 *
 * A single reference collapses back to a plain string, which is what the editor and
 * a model's single-image parameter both take.
 */
export function resolveAdditionalInput(
  inputs: NodeInput | undefined,
  nodeId: string,
  nodes: Array<Pick<NodesType, 'id' | 'data'>>,
  edges: Array<Pick<Edge, 'source' | 'target'>>,
): string | string[] | undefined {
  const byId = new Map(nodes.map((node) => [node.id, node]))

  const refs = [
    ...mediaList(inputs?.additionalInput),
    ...edges
      .filter((edge) => edge.target === nodeId && edge.source !== nodeId)
      .flatMap((edge) => mediaList(byId.get(edge.source)?.data.output)),
  ].filter(Boolean)

  const unique = [...new Set(refs)]

  return unique.length === 1
    ? unique[0]
    : unique.length > 1
      ? unique
      : undefined
}
