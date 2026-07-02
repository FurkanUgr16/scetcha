import { createServerFn } from '@tanstack/react-start'
import { getClientSubscriptionToken } from 'inngest/react'
import { projectFnMiddeware } from '#/features/dashboard/middleware/project'
import { projectExecutionChannel } from '#/inngest/channels/project-execution'
import z from 'zod'
import { inngest } from '#/inngest/client'

export const fetchProjectRealTime = createServerFn({
  method: 'POST',
})
  .middleware([projectFnMiddeware])
  .inputValidator(z.object({ projectId: z.string() }))
  .handler(async ({ data }) => {
    return await getClientSubscriptionToken(inngest, {
      channel: projectExecutionChannel({ projectId: data.projectId }),
      topics: ['status'],
    })
  })
