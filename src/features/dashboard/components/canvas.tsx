/**
 * The drawing surface of a project, rendered in the wide (left) panel of
 * `Projects`.
 *
 * Placeholder on purpose: the React Flow canvas is not wired up yet, so this
 * renders its own name rather than a fake editor. It fills the panel it is
 * given (`size-full`) and owns nothing else — the split with the sidebar is
 * `Projects`' decision, not this component's.
 */
export function Canvas({ projectId }: { projectId: string }) {
  return (
    <div className="size-full flex justify-centers gap-2">
      canvas {projectId}{' '}
    </div>
  )
}
