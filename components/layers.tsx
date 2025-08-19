import React, { useMemo } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useLayerStore } from "@/lib/layer-store"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card"
import { Button } from "./ui/button"
import {
  ArrowRight,
  CornerLeftDown,
  Ellipsis,
  GitCompare,
  GitCompareArrows,
  Images,
  Layers2,
  Trash,
} from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useImageStore } from "@/lib/store"
import LayerImage from "./layers/layer-image"
import { cn } from "@/lib/utils"
import Image from "next/image"
import LayerInfo from "./layers/layer-info"

export default function Layers() {
  const layers = useLayerStore((state) => state.layers)
  const activeLayer = useLayerStore((state) => state.activeLayer)
  const setActiveLayer = useLayerStore((state) => state.setActiveLayer)
  const addLayer = useLayerStore((state) => state.addLayer)
  const generating = useImageStore((state) => state.generating)
  const layerComparisonMode = useLayerStore(
    (state) => state.layerComparisonMode
  )
  const setLayerComparisonMode = useLayerStore(
    (state) => state.setLayerComparisonMode
  )
  const comparedLayers = useLayerStore((state) => state.comparedLayers)
  const toggleComparedLayer = useLayerStore(
    (state) => state.toggleComparedLayer
  )
  const setComparedLayers = useLayerStore((state) => state.setComparedLayers)

  const MCard = useMemo(() => motion(Card), [])
  const MButton = useMemo(() => motion(Button), [])

  const getLayerName = useMemo(
    () => (id: string) => {
      const layer = layers.find((l) => l.id === id)
      return layer ? layer.url : "Nothing here"
    },
    [layers]
  )

  const visibleLayers = useMemo(
    () =>
      layerComparisonMode
        ? layers.filter((layer) => layer.url && layer.resourceType === "image")
        : layers,
    [layerComparisonMode, layers]
  )

  return (
    <MCard
      layout
      className="basis-[320px] shrink-0 scrollbar-thin scrollbar-track-secondary overflow-y-scroll scrollbar-thumb-primary scrollbar-thumb-rounded-full scrollbar-track-rounded-full overflow-x-hidden relative flex flex-col shadow-2xl border-l"
    >
      <CardHeader className="sticky top-0 z-50 px-4 py-6 min-h-28 bg-card/80 backdrop-blur-sm shadow-sm border-b">
        {layerComparisonMode ? (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="h-3 w-3 rounded-full bg-primary animate-pulse"></div>
              <CardTitle className="text-sm font-medium">Comparing Layers</CardTitle>
            </div>
            <CardDescription className="flex gap-2 items-center p-2 bg-background/50 rounded-md border">
              <Image
                alt="compare"
                width={32}
                height={32}
                src={getLayerName(comparedLayers[0]) as string}
                className="rounded-sm object-cover border"
              />
              {comparedLayers.length > 0 && <ArrowRight className="text-primary" />}
              {comparedLayers.length > 1 ? (
                <Image
                  alt="compare"
                  width={32}
                  height={32}
                  src={getLayerName(comparedLayers[1]) as string}
                  className="rounded-sm object-cover border"
                />
              ) : (
                <span className="text-xs text-muted-foreground italic">Select a layer</span>
              )}
            </CardDescription>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="h-0.5 w-6 bg-gradient-to-r from-primary to-secondary rounded-full"></div>
              <CardTitle className="text-sm font-medium">
                {activeLayer.name || "Layers"}
              </CardTitle>
            </div>
            {activeLayer.width && activeLayer.height ? (
              <CardDescription className="text-xs flex items-center gap-1">
                <span className="inline-flex items-center justify-center rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary ring-1 ring-inset ring-primary/20">
                  {activeLayer.width}×{activeLayer.height}
                </span>
                <span className="text-muted-foreground">{activeLayer.format}</span>
              </CardDescription>
            ) : null}
          </div>
        )}
      </CardHeader>
      <motion.div className="flex-1 flex flex-col ">
        <AnimatePresence>
          {visibleLayers.map((layer, index) => {
            return (
              <motion.div
                animate={{ scale: 1, opacity: 1 }}
                initial={{ scale: 0, opacity: 0 }}
                exit={{ scale: 0, opacity: 0 }}
                layout
                className={cn(
                  "cursor-pointer ease-in-out hover:bg-secondary border border-transparent",
                  {
                    "border-primary": layerComparisonMode
                      ? comparedLayers.includes(layer.id)
                      : activeLayer.id === layer.id,
                    "animate-pulse": generating,
                  }
                )}
                key={layer.id}
                onClick={() => {
                  if (generating) return
                  if (layerComparisonMode) {
                    toggleComparedLayer(layer.id)
                  } else {
                    setActiveLayer(layer.id)
                  }
                }}
              >
                <div className="relative p-4 flex items-center hover:bg-secondary/50 transition-colors">
                  <div className="flex gap-2 items-center h-8 w-full justify-between">
                    {!layer.url ? (
                      <div className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-primary"></span>
                        <p className="text-xs font-medium">
                          New layer
                        </p>
                      </div>
                    ) : null}
                    <LayerImage layer={layer} />
                    {layers.length !== 1 && (
                      <LayerInfo layer={layer} layerIndex={index} />
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </motion.div>
      <CardContent className="sticky bottom-0 bg-card flex gap-2  shrink-0">
        <MButton
          layout
          onClick={() => {
            addLayer({
              id: crypto.randomUUID(),
              url: "",
              height: 0,
              width: 0,
              publicId: "",
              name: "",
              format: "",
            })
          }}
          variant="outline"
          className="w-full flex gap-2"
        >
          <span className="text-xs">Create Layer</span>
          <Layers2 className="text-secondary-foreground" size={18} />
        </MButton>
        <MButton
          disabled={!activeLayer.url || activeLayer.resourceType === "video"}
          layout
          onClick={() => {
            if (layerComparisonMode) {
              setLayerComparisonMode(!layerComparisonMode)
            } else {
              setComparedLayers([activeLayer.id])
            }
          }}
          variant={layerComparisonMode ? "destructive" : "outline"}
          className="w-full flex gap-2"
        >
          <motion.span className={cn("text-xs font-bold")}>
            {layerComparisonMode ? "Stop Comparing" : "Compare"}
          </motion.span>
          {!layerComparisonMode && (
            <Images className="text-secondary-foreground" size={18} />
          )}
        </MButton>
      </CardContent>
    </MCard>
  )
}
