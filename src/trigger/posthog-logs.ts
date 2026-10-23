import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http'
import { resourceFromAttributes } from '@opentelemetry/resources'
import {
  BatchLogRecordProcessor,
  LoggerProvider,
} from '@opentelemetry/sdk-logs'

let loggerProvider: LoggerProvider | null | undefined

function getWorkflowLogger() {
  if (loggerProvider !== undefined) {
    return loggerProvider?.getLogger('posthog-workflow-exporter')
  }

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

    loggerProvider = null
    return undefined
  }

  const exporter = new OTLPLogExporter({
    url: new URL('/i/v1/logs', host).toString(),
    headers: { Authorization: `Bearer ${apiKey}` },
  })

  loggerProvider = new LoggerProvider({
    resource: resourceFromAttributes({ 'service.name': 'scetcha-trigger' }),
    processors: [new BatchLogRecordProcessor({ exporter })],
  })

  return loggerProvider.getLogger('posthog-workflow-exporter')
}

const workflowLogger = getWorkflowLogger()

type WorkflowLogAttributes = Record<string, number | string>

/** Emits only lifecycle records introduced for PostHog Logs. */
export async function logWorkflowLifecycle(
  body:
    'workflow_run_started' | 'workflow_run_completed' | 'workflow_run_failed',
  attributes: WorkflowLogAttributes,
) {
  if (!workflowLogger || !loggerProvider) return

  workflowLogger.emit({ severityText: 'info', body, attributes })

  try {
    await loggerProvider.forceFlush()
  } catch {
    // Observability delivery must not change the workflow outcome.
  }
}
