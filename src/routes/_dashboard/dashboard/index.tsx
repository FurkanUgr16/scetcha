import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_dashboard/dashboard/')({
  component: RouteComponent,
})

function RouteComponent() {
  // The app shell (`/_dashboard`) owns the sidebar trigger and the theme
  // toggle, so pages below it do not repeat them.
  return <div>Hello "/_dashboard/dashboard/"!</div>
}
