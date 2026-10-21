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
 * The group adds nothing to its own `h-full w-full` base classes: it fills the
 * `main` of `/_dashboard`, which is viewport-height and `min-h-0`, so both
 * percentages resolve and the canvas really does get the screen. `w-screen`
 * would measure the *window* here, not the space the sidebar left, and put a
 * horizontal scrollbar on the page.
 *
 * The save mutation is created *here* and handed to the canvas, which draws the
 * save icon itself (top-right `<Panel>` over the flow), so the badge reads the
 * state of the very mutation the board saves through. Query 5 scopes
 * `isPending`/`isSuccess`/`isError` to one `useMutation()` instance, so calling
 * the hook once per child would leave the save icon on `idle` for ever; this
 * component already renders both children, so it is the shallowest place that
 * can hold it.
 */
export function ProjectShell({ projectId }: { projectId: string }) {
  return (
    <ResizablePanelGroup id="project-panels" className="min-h-0">
      <ResizablePanel id="canvas" minSize={CANVAS_MIN_SIZE}>
        <Canvas projectId={projectId} />
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize project panels" />
      <RightSidebar projectId={projectId} />
    </ResizablePanelGroup>
  )
}
