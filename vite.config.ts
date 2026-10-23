import { defineConfig, loadEnv } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import { sentryTanstackStart } from '@sentry/tanstackstart-react/vite'

/**
 * Tunnel host (ngrok, for the Polar webhooks) taken from `BETTER_AUTH_URL` — the
 * `dev` script loads `.env.local` into this process, so the config and the auth
 * instance read the same source. Vite answers "Blocked request. This host is not
 * allowed." to any Host it does not know, which is the error you get when you
 * open the tunnel URL; deriving the hostname means a new ngrok URL only ever
 * means editing `.env.local`.
 */

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    server: {
      allowedHosts: ['etymologizable-jaiden-unstuttering.ngrok-free.dev'],
    },
    resolve: { tsconfigPaths: true },
    plugins: [
      devtools(),
      nitro(),
      tailwindcss(),
      tanstackStart(),
      viteReact(),
      babel({ presets: [reactCompilerPreset()] }),
      sentryTanstackStart({
        org: env.VITE_ORG_NAME,
        project: env.VITE_PROJECT_NAME,
        authToken: env.SENTRY_AUTH_TOKEN,
      }),
    ],
  }
})
