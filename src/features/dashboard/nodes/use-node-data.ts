import { useCallback } from 'react'
import { useDebouncedCallback } from 'use-debounce'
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
 * `updateNode` writes with `updateNodeData` (which merges the patch into `data`) so
 * the board and this editor show it at once, and only *then* saves the board, because
 * that write never reaches `onNodesChange` — the canvas debounced save fires
 * for interactions only — so a node edit not persisted here is lost the next time the
 * board saves. The save is debounced for the same reason the canvas debounces its own,
 * and with the same window: a slider drag or a typed prompt is one edit per frame and
 * only the last one is worth a request. `flushOnExit` covers the edit still pending
 * when the editor unmounts; a page closed inside the window can still lose it, since a
 * server function's `fetch` is not `keepalive`.
 *
 * The save reads the whole graph back off the store (`getNodes()`/`getEdges()` through
 * `toWorkflow`) instead of the patch it was called with: by the time the debounce
 * fires the patch is long applied, and one request then carries every node edited in
 * that window.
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

  const save = useDebouncedCallback(
    () =>
      updateProject.mutate({
        data: { projectId, workflow: toWorkflow(getNodes(), getEdges()) },
      }),
    1500,
    { flushOnExit: true },
  )

  const updateNode = useCallback(
    (newData: Partial<T>) => {
      updateNodeData(id, newData)
      save()
    },
    [id, updateNodeData, save],
  )

  return [data ?? initialData, updateNode] as const
}
