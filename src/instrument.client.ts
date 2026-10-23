import * as Sentry from '@sentry/tanstackstart-react'

Sentry.init({
  dsn: import.meta.env?.VITE_SENTRY_DSN ?? process.env.VITE_SENTRY_DSN,

  // Set tracesSampleRate to 1.0 to capture 100%
  // of transactions for tracing.
  // We recommend adjusting this value in production.
  // Learn more at https://docs.sentry.io/platforms/javascript/configuration/options/#traces-sample-rate
  tracesSampleRate: 1.0,
})
