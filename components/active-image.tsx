import { useImageStore } from "@/lib/store"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { Layer, useLayerStore } from "@/lib/layer-store"
import { motion } from "framer-motion"
import ImageComparison from "./layers/image-comparison"

export default function ActiveImage() {
  const generating = useImageStore((state) => state.generating)
  const activeLayer = useLayerStore((state) => state.activeLayer)
  const layerComparisonMode = useLayerStore(
    (state) => state.layerComparisonMode
  )
  const comparedLayers = useLayerStore((state) => state.comparedLayers)
  const layers = useLayerStore((state) => state.layers)

  if (!activeLayer.url && comparedLayers.length === 0) return null

  const renderLayer = (layer: Layer) => (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="relative rounded-xl overflow-hidden shadow-2xl border border-border/50 bg-card/20 backdrop-blur-sm">
        {layer.resourceType === "image" && (
          <div className="relative">
            <Image
              alt={layer.name || "Image"}
              src={layer.url || ""}
              width={layer.width || 800}
              height={layer.height || 600}
              className={cn(
                "object-contain max-h-[80vh]",
                generating ? "animate-pulse" : ""
              )}
            />
            {layer.name && (
              <div className="absolute bottom-2 left-2 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-medium">
                {layer.name}
              </div>
            )}
          </div>
        )}
        {layer.resourceType === "video" && (
          <div className="relative">
            <video
              width={layer.width}
              height={layer.height}
              controls
              className="rounded-lg object-contain max-w-full max-h-[80vh]"
              src={layer.transcriptionURL || layer.url}
            />
            {layer.name && (
              <div className="absolute bottom-2 left-2 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-medium">
                {layer.name}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )

  if (layerComparisonMode && comparedLayers.length > 0) {
    const comparisonLayers = comparedLayers
      .map((id) => layers.find((l) => l.id === id))
      .filter(Boolean) as Layer[]

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="w-full relative h-svh p-6 md:p-12 lg:p-24 bg-gradient-to-br from-background to-secondary/30 flex flex-col items-center justify-center"
      >
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="relative z-10 w-full h-full flex items-center justify-center">
          <ImageComparison layers={comparisonLayers} />
        </div>
      </motion.div>
    )
  }

  return (
    <div className="w-full relative h-svh p-6 md:p-12 lg:p-24 bg-gradient-to-br from-background to-secondary/30 flex flex-col items-center justify-center">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        {renderLayer(activeLayer)}
      </div>
    </div>
  )
}
