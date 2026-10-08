/**
 * Right-hand inspector for a project, rendered in the narrow panel of
 * `Projects`.
 *
 * Placeholder on purpose: what belongs here (layers, properties, assets) is not
 * built yet, so it renders its own name rather than invented UI. It takes no
 * props and sets no width of its own — the panel around it is sized by
 * `Projects`, which keeps the resizable constraints in one place.
 */
export function RightSidebar() {
  return <div className="size-full">right-sidebar</div>
}
