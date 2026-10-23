import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import {
  PostHogErrorBoundary,
  PostHogProvider,
  usePostHog,
} from '@posthog/react'
import { NuqsAdapter } from 'nuqs/adapters/tanstack-router'
import { useEffect, useRef } from 'react'

import TanStackQueryDevtools from '#/integrations/tanstack-query/devtools'

import appCss from '#/styles.css?url'

import type { QueryClient } from '@tanstack/react-query'
import { ThemeProvider } from '#/components/theme-provider'
import { NotFound } from '#/components/not-found'
import { TooltipProvider } from '#/components/ui/tooltip'
import { Toaster } from '#/components/ui/toast'
import { authClient } from '#/lib/auth-client'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Scetcha',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const posthogApiKey = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
  const posthogHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST

  if (import.meta.env.DEV && !posthogApiKey) {
    throw new Error(
      'VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_PROJECT_TOKEN is configured',
    )
  }

  if (import.meta.env.DEV && !posthogHost) {
    throw new Error(
      'VITE_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_HOST is configured',
    )
  }

  const app = (
    <>
      <NuqsAdapter>
        <TooltipProvider>
          <ThemeProvider>
            {children}
            <Toaster />
          </ThemeProvider>
        </TooltipProvider>
      </NuqsAdapter>
      <TanStackDevtools
        config={{
          position: 'bottom-right',
        }}
        plugins={[
          {
            name: 'Tanstack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
          TanStackQueryDevtools,
        ]}
      />
    </>
  )

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="antialiased">
        {posthogApiKey && posthogHost ? (
          <PostHogProvider
            apiKey={posthogApiKey}
            options={{
              api_host: posthogHost,
              defaults: '2025-05-24',
              capture_exceptions: true,
              debug: import.meta.env.DEV,
              tracing_headers:
                typeof window !== 'undefined' ? [window.location.hostname] : [],
            }}
          >
            <PostHogUserIdentity />
            <PostHogErrorBoundary>{app}</PostHogErrorBoundary>
          </PostHogProvider>
        ) : (
          app
        )}
        <Scripts />
      </body>
    </html>
  )
}

function PostHogUserIdentity() {
  const posthog = usePostHog()
  const { data: session, isPending } = authClient.useSession()
  const identifiedUserId = useRef<string | null>(null)

  useEffect(() => {
    if (isPending) return

    const user = session?.user

    if (!user) {
      if (identifiedUserId.current) {
        posthog.reset()
        identifiedUserId.current = null
      }
      return
    }

    if (identifiedUserId.current !== user.id) {
      if (identifiedUserId.current) {
        posthog.reset()
      }

      posthog.identify(user.id, {
        email: user.email,
        name: user.name,
      })
      identifiedUserId.current = user.id
    }
  }, [
    isPending,
    posthog,
    session?.user?.email,
    session?.user?.id,
    session?.user?.name,
  ])

  return null
}
