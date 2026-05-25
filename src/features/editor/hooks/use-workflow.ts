import { queryOptions } from "@tanstack/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getWorkflow } from "#/features/dashboard/data/worklfow";


export const workflowQueryOptions = (projectId: string) => queryOptions({
  queryKey: ["workflows", projectId],
  queryFn: async () => await getWorkflow({ data: { projectId } }),
  enabled: !!projectId
})

export const useSuspenseWorkflow = (projectId: string) => {
  return useSuspenseQuery(workflowQueryOptions(projectId))
}
