import { createFileRoute } from '@tanstack/react-router'
import UserSettings from '#/features/dashboard/components/user-settings'

export const Route = createFileRoute('/settings/user/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <UserSettings />
}
