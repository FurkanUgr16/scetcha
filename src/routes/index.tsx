import SignoutButton from '#/components/auth/signout-button'
import { Button } from '#/components/ui/button'
import { getSession } from '#/lib/auth.functions'

import { createFileRoute, Link, useLoaderData } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  loader: async () => {
    const session = await getSession()
    return { user: session?.user }
  },
  component: App,
})

function App() {
  const { user } = Route.useLoaderData()
  return (
    <div className="flex items-center justify-center h-screen">
      {!user ? (
        <div className="flex gap-4 items-center">
          <Button>
            <Link to="/login">Login</Link>
          </Button>
          <Button variant={'secondary'}>
            <Link to="/signup">Signup</Link>
          </Button>
        </div>
      ) : (
        <div className="flex gap-4">
          <Button asChild>
            <Link to="/dashboard">Dashboard</Link>
          </Button>
          <SignoutButton />
        </div>
      )}
    </div>
  )
}
