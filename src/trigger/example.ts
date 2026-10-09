import { logger, task, wait } from '@trigger.dev/sdk'

type HelloWorldPayload = {
  name: string
}

export const helloWorldTask = task({
  id: 'hello-world',
  // Keep this task well under the project maxDuration in trigger.config.ts
  maxDuration: 300,
  run: async (payload: HelloWorldPayload, { ctx }) => {
    logger.info('Hello, world!', { payload, ctx })

    await wait.for({ seconds: 5 })

    return { message: `Hello, ${payload.name}!` }
  },
})
