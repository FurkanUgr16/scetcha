import { Panel } from "@xyflow/react"
import { Button } from "#/components/ui/button"
import { Navigation, ImageIcon, Video, Upload, Hand } from "lucide-react"
import { TextNode } from "./add-node"


type ControlsProps = {
  activeTool: "select" | "pan",
  setActiveTool: (value: "select" | "pan",) => void

}

export const Controls = ({ activeTool, setActiveTool }: ControlsProps) => {

  return (
    <Panel position="bottom-center" className="mb-6 flex items-center gap-4 pointer-events-none">

      {/* Sol Araç Grubu (Navigasyon & Etkileşim) */}
      <div className="flex items-center gap-1 bg-background/80 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border pointer-events-auto">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setActiveTool('select')}
          className={`rounded-xl hover:bg-secondary ${activeTool === 'select' ? 'bg-secondary' : ''}`}
        >
          <Navigation className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setActiveTool('pan')}
          className={`rounded-xl hover:bg-secondary ${activeTool === 'pan' ? 'bg-secondary' : ''}`}
        >
          <Hand className="w-5 h-5" />
        </Button>
        <TextNode />
        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-secondary">
          <ImageIcon className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-secondary">
          <Video className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-secondary">
          <Upload className="w-5 h-5" />
        </Button>
      </div>
    </Panel>
  )
}
