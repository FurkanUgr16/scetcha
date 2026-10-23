import { PostHog } from 'posthog-node'

let posthogClient: PostHog | null | undefined

function getPostHogClient() {
  if (posthogClient !== undefined) return posthogClient

  const apiKey = process.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
  const host = process.env.VITE_PUBLIC_POSTHOG_HOST

  if (!apiKey || !host) {
    if (process.env.NODE_ENV !== 'production') {
      const variable = !apiKey
        ? 'VITE_PUBLIC_POSTHOG_PROJECT_TOKEN'
        : 'VITE_PUBLIC_POSTHOG_HOST'
      throw new Error(
        `${variable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${variable} is configured`,
      )
    }

    posthogClient = null
    return posthogClient
  }

  posthogClient = new PostHog(apiKey, {
    host,
    flushAt: 1,
    flushInterval: 0,
  })

  return posthogClient
}

const aiId = (prefix: string, value: string) =>
  `${prefix}-${value.replace(/[^A-Za-z0-9\-_~.@()!':|]/g, '_')}`

type ReplicateGeneration = {
  userId: string
  workflowRunId: string
  modelId: string
  outputCount: number
  latencyMilliseconds: number
}

/**
 * Records one completed Replicate prediction. A workflow run is the session and
 * its single canvas execution is the trace that joins all of its node calls.
 */
export async function captureReplicateGeneration({
  userId,
  workflowRunId,
  modelId,
  outputCount,
  latencyMilliseconds,
}: ReplicateGeneration) {
  const posthog = getPostHogClient()
  if (!posthog) return

  const [provider] = modelId.split('/')
  const sessionId = aiId('workflow', workflowRunId)
  const traceId = aiId('workflow-turn', workflowRunId)

  posthog.capture({
    distinctId: userId,
    event: '$ai_generation',
    properties: {
      $ai_trace_id: traceId,
      $ai_session_id: sessionId,
      $ai_model: modelId,
      $ai_provider: provider,
      $ai_span_name: 'replicate_generation',
      $ai_latency: latencyMilliseconds / 1000,
      output_count: outputCount,
    },
  })

  try {
    await posthog.flush()
  } catch {}
}
