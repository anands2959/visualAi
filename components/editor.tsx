"use client"
import UploadForm from "./upload/upload-form"
import ActiveImage from "./active-image"
import { useLayerStore } from "@/lib/layer-store"
import Layers from "./layers"
import ImageTools from "./toolbar/image-tools"
import VideoTools from "./toolbar/video-tools"
import { ModeToggle } from "./toggle"
import Loading from "./loading"
import ExportAsset from "./toolbar/export-image"

export default function Editor() {
  const activeLayer = useLayerStore((state) => state.activeLayer)

  return (
    <div className="flex h-full bg-background/50 backdrop-blur-sm">
      <div className="py-6 px-4 min-w-48 h-full overflow-y-auto border-r bg-card/50 shadow-sm scrollbar-thin scrollbar-track-secondary scrollbar-thumb-primary scrollbar-thumb-rounded-full scrollbar-track-rounded-full">
        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">Tools</h2>
            <div className="h-0.5 w-12 bg-gradient-to-r from-primary to-secondary rounded-full"></div>
          </div>
          <div className="flex flex-col gap-4">
            {activeLayer.resourceType === "video" ? <VideoTools /> : null}
            {activeLayer.resourceType === "image" ? <ImageTools /> : null}
            {activeLayer.resourceType && (
              <ExportAsset resource={activeLayer.resourceType} />
            )}
          </div>
        </div>
      </div>
      <Loading />
      <ActiveImage />
      <UploadForm />
      <Layers />
    </div>
  )
}
