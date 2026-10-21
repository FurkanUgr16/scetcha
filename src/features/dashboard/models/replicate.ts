import Replicate from 'replicate'

function getReplicateApiKey() {
  const apiKey = process.env.REPLICATE_API_TOKEN

  if (!apiKey) throw new Error('REPLICATE_API_TOKEN must set')

  return apiKey
}

const auth = getReplicateApiKey()

export const replicate = new Replicate({
  auth,
})
