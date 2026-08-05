import { createServerFn } from '@tanstack/react-start'
import { userMiddlewareFn } from '../middleware/user'
import { userEmailSchema } from '../components/user-delete'
import { auth } from '#/lib/auth'
import { supabase } from '#/lib/supabase/client'
import z from 'zod'
import { err } from 'inngest/types'

export const deleteUser = createServerFn({ method: 'POST' })
  .middleware([userMiddlewareFn])
  .validator(userEmailSchema)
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
  .validator(
    z.object({
      fullName: z.string(),
      fileName: z.string().optional(),
      contentType: z.string().optional(),
      base: z.base64().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const { headers, session } = context
    const { fullName, contentType, fileName, base } = data

    let imageUrl: string | undefined

    if (base) {
      const buffer = Buffer.from(base, 'base64')
      const path = `${session.user.id}.${fileName}`

      const { error } = await supabase.storage
        .from('profile-image')
        .upload(path, buffer, { contentType })

      if (error) throw new Error(error.message)

      const { data: image } = supabase.storage
        .from('profile-image')
        .getPublicUrl(path)

      imageUrl = image.publicUrl
    }

    const result = await auth.api.updateUser({
      headers,
      body: {
        ...(fullName && { name: fullName }),
        ...(imageUrl && { image: imageUrl }),
      },
    })

    return result
  })
