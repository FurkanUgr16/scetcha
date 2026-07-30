import { NonRetriableError } from 'inngest'
import { NodeType } from '#/generated/prisma/enums'

export const resolvedCacheOutput = (
  nodeType: NodeType,
  data: Record<string, unknown>,
): Record<string, unknown> => {
  const url =
    (data as { videoUrl?: string; imageUrl?: string }).videoUrl ??
    (data as { imageUrl?: string }).imageUrl

  if (!url) {
    throw new NonRetriableError(
      "The previous node hasn't been generated yet. You need to run it first.",
    )
  }

  const isVideo = nodeType.includes('VIDEO')
  return isVideo ? { videoUrl: url } : { imageUrl: url }
}
