import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '#/components/ui/resizable'

import { Canvas } from './canvas'
import { RightSidebar } from './right-sidebar'

/**
 * Default width of the right sidebar.
 *
 * Pixels, not a percentage: `react-resizable-panels` warns that percentage
 * *defaults* shift on the server ("Slight layout shift may occur when
 * server-rendering panels with percentage-based default sizes") because the
 * server cannot measure the group. A pixel default serialises to the same
 * `flex-basis` in SSR and on the client, so nothing moves during hydration
 * (`ssr-hydration-safety`).
 */
const SIDEBAR_DEFAULT_SIZE = '20rem'

/** Narrowest the sidebar can be dragged — below this it stops being usable. */
const SIDEBAR_MIN_SIZE = '14rem'

/**
 * Widest the sidebar gets, as a share of the window rather than a fixed width,
 * so the canvas always keeps the majority of the screen.
 *
 * A constraint (unlike a default) is applied after mount, when the group has a
 * measured size, so the SSR caveat above does not apply to it.
 */
const SIDEBAR_MAX_SIZE = '50%'

/**
 * Floor for the canvas — keeps a long drag from collapsing the surface the user
 * is actually working on.
 */
const CANVAS_MIN_SIZE = '16rem'

/**
 * Project editor layout: the canvas and the right sidebar, split by a draggable
 * handle.
 *
 * Horizontal (`orientation` is the library default) with the canvas first, so
 * the sidebar reads as an inspector docked to the right edge. The canvas panel
 * deliberately has *no* `defaultSize`: an unsized panel is given the space the
 * sized one leaves (`flex-basis: 0; flex-grow: 1`), which is exactly "canvas
 * fills, sidebar keeps its width" — and it means the two defaults can never sum
 * to more than 100%.
 *
 * `preserve-pixel-size` on the sidebar keeps that width constant when the
 * window itself is resized (a docked inspector should not stretch); the canvas
 * keeps the library's default `preserve-relative-size`, which the group requires
 * at least one panel to have.
 *
 * `min-h-0` + `flex-1` matter as much as the panel props: this renders inside
 * `/_dashboard`'s `div.flex-1.flex-col`, and `ResizablePanelGroup`'s own
 * `h-full` only resolves if every ancestor has a definite height — flexing into
 * the parent's free space is what makes the split fill the viewport for real.
 */
export function ProjectShell({ projectId }: { projectId: string }) {
  return (
    <ResizablePanelGroup id="project-panels" className="min-h-0 w-full flex-1">
      <ResizablePanel id="canvas" minSize={CANVAS_MIN_SIZE}>
        <Canvas projectId={projectId} />
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize project panels" />
      <ResizablePanel
        id="right-sidebar"
        defaultSize={SIDEBAR_DEFAULT_SIZE}
        minSize={SIDEBAR_MIN_SIZE}
        maxSize={SIDEBAR_MAX_SIZE}
        groupResizeBehavior="preserve-pixel-size"
      >
        <RightSidebar />
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
