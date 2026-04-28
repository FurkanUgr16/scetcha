import { getSession } from '#/lib/auth.functions'
import { createFileRoute } from '@tanstack/react-router'
import { Navbar } from '#/features/landing-page/components/navbar'

export const Route = createFileRoute('/')({
  loader: async () => {
    const session = await getSession()
    return { user: session?.user }
  },
  component: App,
})

function App() {
  const { user } = Route.useLoaderData()

  return <Navbar user={user} />
}
