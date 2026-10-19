import type { Edge } from '@xyflow/react'

import type { NodeType, NodesType } from '../nodes/nodeRegistry'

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
