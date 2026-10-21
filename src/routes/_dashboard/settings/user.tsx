import { createFileRoute } from '@tanstack/react-router'

import { UserSettings } from '#/features/dashboard/settings/components/user-settings'

export const Route = createFileRoute('/_dashboard/settings/user')({
  component: UserSettings,
})
