import { createServerFn } from '@tanstack/react-start'
import { userMiddlewareFn } from '../middleware/user'
import { userSchema } from '../components/user-settings'
import { userEmailSchema } from '../components/user-delete'
import { auth } from '#/lib/auth'

export const deleteUser = createServerFn({ method: 'POST' })
  .middleware([userMiddlewareFn])
  .inputValidator(userEmailSchema)
  .handler(async ({ context, data }) => {
    const { headers, session } = context

    if (data.email !== session.user.email) {
      throw new Error('Email does not match')
    }

    const { success } = await auth.api.deleteUser({
      headers,
      body: {},
    })
    return success
  })

export const updateUser = createServerFn({ method: 'POST' })
  .middleware([userMiddlewareFn])
  .inputValidator(userSchema)
  .handler(async ({ data, context }) => {
    const { headers } = context

    await auth.api.updateUser({
      headers: headers,
      body: {
        ...(data.fullName && { name: data.fullName }),
        ...(data.image && { image: data.image }),
      },
    })
  })
