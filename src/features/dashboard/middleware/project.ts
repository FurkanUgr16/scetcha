import { auth } from '#/lib/auth'
import { createMiddleware } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { polarClient } from '#/lib/polar'

export const projectFnMiddeware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const headers = await getRequestHeaders()
    const session = await auth.api.getSession({ headers })

    if (!session) {
      throw new Error('UNAUTHORIZED')
    }

    const customer = await polarClient.customers.getStateExternal({
      externalId: session?.user.id,
    })

    return next({
      context: {
        user: session.user,
        customer,
      },
    })
  },
)
