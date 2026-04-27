import SignoutButton from '#/components/auth/signout-button'
import { Button } from '#/components/ui/button'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/_protected/dashboard/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="flex gap-4  ">
        <Button asChild>
          <Link to="/">Homepage</Link>
        </Button>
        <SignoutButton />
      </div>
    </div>
  )
}
