import { supabase } from '#/lib/supabase/client'
import { projectFnMiddeware } from '../middleware/project'
import { prisma } from '#/db'
import * as z from 'zod'
import { createServerFn } from '@tanstack/react-start'
import { createId } from '@paralleldrive/cuid2'

export const uploadReferenceImage = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .validator(
    z.object({
      nodeId: z.string(),
      name: z.string(),
      size: z
        .number()
        .max(5 * 1024 * 1024, 'You can only upload images up to 5MB.'),
      mimeType: z.string(),
      base64: z.base64(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { base64, mimeType, name, nodeId, size } = data

    await prisma.node.findFirstOrThrow({
      where: {
        id: nodeId,
        project: {
          userId: context.user.id,
        },
      },
      select: { id: true },
    })

    const buffer = Buffer.from(base64, 'base64')
    const path = `${context.user.id}/${nodeId}/${createId()}-${name.split('.').pop()}`

    const { error } = await supabase.storage
      .from('reference-images')
      .upload(path, buffer, { contentType: mimeType, upsert: true })

    if (error) throw new Error(error.message)

    const { data: image } = supabase.storage
      .from('reference-images')
      .getPublicUrl(path)

    await prisma.node.update({
      where: { id: nodeId },
      data: {
        data: {
          imageUrl: image.publicUrl,
          imageName: name,
          imageSize: size,
          imagePath: path,
        },
      },
    })

    return { url: image.publicUrl, name, size, path }
  })

export const deleteReferenceImage = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .validator(z.object({ nodeId: z.string() }))
  .handler(async ({ context, data }) => {
    const { nodeId } = data
    const node = await prisma.node.findFirstOrThrow({
      where: {
        id: nodeId,
        project: { userId: context.user.id },
      },
      select: { id: true, data: true },
    })

    const nodeData = node.data as { imagePath?: string }

    if (nodeData.imagePath) {
      const { error } = await supabase.storage
        .from('reference-images')
        .remove([nodeData.imagePath])

      if (error) throw new Error(error.message)
    }
    return await prisma.node.update({
      where: { id: data.nodeId },
      data: { data: {} },
    })
  })
