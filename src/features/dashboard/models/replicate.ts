import Replicate from 'replicate'
import {
  MODEL_BY_ID,
  type ModelId,
  type ModelInput,
  type ModelOutput,
} from './models'

function getReplicateApiKey() {
  const apiKey = process.env.REPLICATE_API_TOKEN

  if (!apiKey) throw new Error('REPLICATE_API_TOKEN must set')

  return apiKey
}

export const replicate = new Replicate({
  auth: getReplicateApiKey(),
})

/**
 * `replicate.run` typed against SUPPORTED_MODELS — `id` picks the accepted inputs
 * and the output shape. Blocks until the prediction finishes (webhooks are the
 * better fit for video runs).
 */
export async function runModel<ID extends ModelId>(
  id: ID,
  input: ModelInput<ID>,
): Promise<ModelOutput<ID>> {
  const output = await replicate.run(MODEL_BY_ID[id].id, { input })
  return output as ModelOutput<ID>
}
