import { realtime } from 'inngest'
import z from 'zod'
import { JobStatus } from '#/generated/prisma/enums'

export const projectExecutionChannel = realtime.channel({
  name: ({ projectId }: { projectId: string }) =>
    `project-execution/${projectId}`,
  topics: {
    status: {
      schema: z.object({
        nodeId: z.string(),
        status: z.enum(JobStatus),
        imageUrl: z.string().optional(),
        videoUrl: z.string().optional(),
        error: z.string().optional(),
      }),
    },
  },
})

export type NodeStatusPayload = z.infer<
  typeof projectExecutionChannel.topics.status.schema
>
