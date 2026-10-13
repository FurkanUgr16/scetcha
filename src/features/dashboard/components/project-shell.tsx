import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '#/components/ui/resizable'

import { Canvas } from './canvas'
import { RightSidebar } from './right-sidebar'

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
      <RightSidebar projectId={projectId} />
    </ResizablePanelGroup>
  )
}
