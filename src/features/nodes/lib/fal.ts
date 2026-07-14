import type { ImagesType, Model } from '../image-output/type'
import { fal } from '@fal-ai/client'

fal.config({
  credentials: process.env.FAL_KEY,
})

type modelExecution = {
  modelId: Model['id']
  input: {
    prompt: string
    referenceImageUrl?: string
    aspectRatio?: string
    resolution?: string
    quality?: 'low' | 'medium' | 'high'
  }
}

export const executeModel = async (execution: modelExecution) => {
  const { modelId, input } = execution
  const result = await fal.subscribe(modelId, {
    input,
  })
  console.log('executeModel result', result)
  return result as unknown as ImagesType
}
