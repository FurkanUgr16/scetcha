import { useCallback } from 'react'
import { useReactFlow, useStore } from '@xyflow/react'

import { useRunProject } from '../project/run-project-provider'
import { useUpdateProject } from '../project/hooks/use-projects'
import { toWorkflow } from '../project/workflow'
import type { NodeData, NodesType } from './nodeRegistry'

/**
 * The live `data` of one node, and the one writer that survives a reload.
 *
 * Reads through the React Flow store (`nodeLookup.get(id)?.data`) rather than
 * mirroring `data` into local state: a node on the board and the right-sidebar
 * editor edit the *same* node, and a local copy in either of them would keep
 * painting the value it last wrote long after the other one changed it.
 *
 * `updateNode` writes with `updateNodeData` (which merges the patch into `data`)
 * and then saves the board, because that write never reaches `onNodesChange` —
 * the canvas debounced save only fires for interactions — so a node edit that is
 * not persisted here is lost the next time the board saves. The save sends the
 * whole graph (that is what `updateProjectServerFn` takes) built from
 * `getNodes()`/`getEdges()` with the patch applied to this node: `updateNodeData`
 * goes through React Flow's batch queue, so reading the store on the next line
 * would still see the pre-patch board.
 *
 * Needs both providers the project editor renders (`ReactFlowProvider`,
 * `ProjectRunProvider`); it is a project-editor hook, not a generic one.
 */
export function useNodeData<T extends NodeData>(id: string, initialData: T) {
  const { projectId } = useRunProject()
  const { updateNodeData, getNodes, getEdges } = useReactFlow<NodesType>()
  const updateProject = useUpdateProject()

  const data = useStore(
    (store) => store.nodeLookup.get(id)?.data as T | undefined,
  )

  const updateNode = useCallback(
    (newData: Partial<T>) => {
      updateNodeData(id, newData)

      updateProject.mutate({
        data: {
          projectId,
          workflow: toWorkflow(
            getNodes().map((node) =>
              node.id === id
                ? { ...node, data: { ...node.data, ...newData } }
                : node,
            ),
            getEdges(),
          ),
        },
      })
    },
    [id, projectId, updateNodeData, getNodes, getEdges, updateProject],
  )

  return [data ?? initialData, updateNode] as const
}
