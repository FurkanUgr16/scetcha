import { getSession } from '#/lib/auth.functions'
import { createFileRoute } from '@tanstack/react-router'
import { Navbar } from '#/features/landing-page/components/navbar'
import { useUser } from '#/features/dashboard/hooks/use-user'

export const Route = createFileRoute('/')({
  loader: async () => {
    await getSession()
  },
  component: App,
})

function App() {
  const { data: user } = useUser()

  return <Navbar user={user} />
}
