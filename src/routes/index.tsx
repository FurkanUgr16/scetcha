import { createFileRoute, Link } from '@tanstack/react-router'

import { getSession } from '#/lib/auth.functions'
import { buttonVariants } from '#/components/ui/button'

/**
 * Public route that still knows who is signed in — the session is read once in
 * `beforeLoad` and exposed as `context.user` (`null` when anonymous), so the
 * page never renders a signed-out CTA to a signed-in user.
 */
export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    const session = await getSession()
    return { user: session?.user ?? null }
  },
  component: Home,
})

function Home() {
  const { user } = Route.useRouteContext()

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight">Scetcha</h1>
        <p className="text-muted-foreground max-w-md text-balance">
          {user ? (
            <>
              You are signed in as <strong>{user.email}</strong>. Protected
              routes live under <code>src/routes/_dashboard</code>.
            </>
          ) : (
            <>
              TanStack Start + Better Auth + Drizzle + Neon. Sign in to reach
              the protected <code>/dashboard</code> route.
            </>
          )}
        </p>
      </div>
      <div className="flex items-center gap-3">
        {user ? (
          <Link to="/dashboard" className={buttonVariants()}>
            Go to dashboard
          </Link>
        ) : (
          <Link to="/login" className={buttonVariants()}>
            Sign in
          </Link>
        )}
      </div>
      <p className="text-muted-foreground text-xs">
        Edit <code>src/routes/index.tsx</code> to get going.
      </p>
    </main>
  )
}
