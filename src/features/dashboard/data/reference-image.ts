import { supabase } from '#/lib/supabase/client'
import { projectFnMiddeware } from '../middleware/project'
import { prisma } from '#/db'
import * as z from 'zod'
import { createServerFn } from '@tanstack/react-start'

// export const getReferenceImage = createServerFn({ method: 'GET' })
//   .middleware([projectFnMiddeware])
//   .inputValidator(z.object({ nodeId: z.string() }))
//   .handler(async ({ context, data }) => {
//     return await prisma.referenceImage.findFirst({
//       where: {
//         nodeId: data.nodeId,
//         node: {
//           project: { userId: context.user.id },
//         },
//       },
//       orderBy: { order: 'asc' },
//     })
//   })

export const uploadReferenceImage = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .inputValidator(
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

    const existingImage = await prisma.referenceImage.findMany({
      where: { nodeId },
      select: { path: true },
    })

    if (existingImage.length > 0) {
      await supabase.storage
        .from('reference-images')
        .remove(existingImage.map((i) => i.path))
    }

    const buffer = Buffer.from(base64, 'base64')
    const path = `${context.user.id}/${nodeId}/${Date.now()}-${name}`

    const { error } = await supabase.storage
      .from('reference-images')
      .upload(path, buffer, { contentType: mimeType, upsert: true })

    if (error) throw new Error(error.message)

    const { data: image } = await supabase.storage
      .from('reference-images')
      .getPublicUrl(path)

    await prisma.node.update({
      where: { id: nodeId },
      data: {
        data: { imageUrl: image.publicUrl, imageName: name, imageSize: size },
      },
    })

    return { url: image.publicUrl, name, size }
  })

export const deleteReferenceImage = createServerFn({ method: 'POST' })
  .middleware([projectFnMiddeware])
  .inputValidator(z.object({ nodeId: z.string() }))
  .handler(async ({ context, data }) => {
    const { nodeId } = data
    const node = await prisma.node.findFirstOrThrow({
      where: {
        id: nodeId,
        project: { userId: context.user.id },
      },
      select: { id: true, data: true },
    })

    const nodeData = node.data as { imageUrl?: string }

    if (nodeData.imageUrl) {
      const url = new URL(nodeData.imageUrl)

      const path = url.pathname.split('/object/public/reference-images/')[1]

      if (path) {
        await supabase.storage
          .from('reference-images')
          .remove([decodeURIComponent(path)])
      }
    }
    return await prisma.node.update({
      where: { id: data.nodeId },
      data: { data: {} },
    })
  })
