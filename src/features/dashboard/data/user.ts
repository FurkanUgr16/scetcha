import { createServerFn } from '@tanstack/react-start'
import { userMiddlewareFn } from '../middleware/user'
import { auth } from '#/lib/auth'
import { redirect } from '@tanstack/react-router'
import { userSchema } from '../components/user-settings'
import { getRequestHeaders } from '@tanstack/react-start/server'

export const deleteUser = createServerFn({ method: 'POST' })
  .middleware([userMiddlewareFn])
  .handler(async () => {
    await auth.api.deleteUser()
    throw redirect({ to: '/signup' })
  })

export const updateUser = createServerFn({ method: 'POST' })
  .middleware([userMiddlewareFn])
  .inputValidator(userSchema)
  .handler(async ({ data }) => {
    await auth.api.updateUser({
      body: {
        name: data.fullName,
        image: data.image,
      },
    })
  })
