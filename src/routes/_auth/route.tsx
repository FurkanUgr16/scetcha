import { ScetchaLogo } from '#/components/logo/scetcha-logo'
import { Link, createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="grid h-svh lg:grid-cols-2">
      {/*
        Height budget: `h-svh` on the grid + `min-h-0 overflow-y-auto` here keeps
        this column exactly one screen tall (without `min-h-0` the row grows to
        the form's min-content height and the *page* scrolls). Short windows get
        less padding rather than a squashed form.
      */}
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-6 md:p-10 [@media(max-height:740px)]:p-4">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link to="/" className="flex items-center gap-2 font-medium">
            <ScetchaLogo width={30} height={34} />
          </Link>
        </div>
        {/* `my-auto` not `items-center`: centers when it fits, top-aligns when it
            does not, so an overflowing form (or inline errors) never clips above
            the scroll container. */}
        <div className="flex flex-1 justify-center">
          <div className="my-auto w-full max-w-xs">
            <Outlet />
          </div>
        </div>
      </div>
      <div className="relative hidden bg-muted lg:block">
        <img
          src="/placeholder.svg"
          alt="Image"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  )
}
