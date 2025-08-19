"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { useLayerStore } from "@/lib/layer-store"
import { useImageStore } from "@/lib/store"
import { Wand2 } from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export default function ImageModify() {
  const [prompt, setPrompt] = useState("")
  const { toast } = useToast()
  const activeLayer = useLayerStore((state) => state.activeLayer)
  const setGenerating = useImageStore((state) => state.setGenerating)
  const generating = useImageStore((state) => state.generating)
  const setActiveLayer = useLayerStore((state) => state.setActiveLayer)
  const addLayer = useLayerStore((state) => state.addLayer)

  const handleModify = async () => {
    if (!activeLayer?.url) {
      toast({
        variant: "destructive",
        title: "No image selected",
        description: "Please select an image to modify",
      })
      return
    }

    if (!prompt.trim()) {
      toast({
        variant: "destructive",
        title: "Empty prompt",
        description: "Please enter a modification prompt",
      })
      return
    }

    try {
      setGenerating(true)
      const response = await fetch('/api/modify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl: activeLayer.url,
          prompt: prompt,
        }),
      })

      const result = await response.json()
      if (!result.success) {
        throw new Error(result.error)
      }

      // Wait for image processing
      const downloadResponse = await fetch(`/api/download?url=${encodeURIComponent(result.url)}&publicId=${encodeURIComponent(activeLayer.publicId)}&quality=original&format=jpg`)
      const data = await downloadResponse.json()

      if (data.error) {
        throw new Error(data.error)
      }

      const newLayerId = crypto.randomUUID()
      addLayer({
        id: newLayerId,
        name: "modified-" + activeLayer.name,
        format: activeLayer.format,
        height: activeLayer.height,
        width: activeLayer.width,
        url: data.url,
        publicId: activeLayer.publicId,
        resourceType: "image",
      })
      setActiveLayer(newLayerId)
      toast({
        title: "Success",
        description: "Image modified successfully",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to modify image",
      })
    } finally {
      setGenerating(false)
    }
  }

  return (
    <Popover>
      <PopoverTrigger disabled={!activeLayer?.url} asChild>
        <Button variant="outline" className="py-8">
          <span className="flex gap-1 items-center justify-center flex-col text-xs font-medium">
            AI Modify
            <Wand2 size={18} />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">
              AI Image Modification
            </h4>
            <p className="text-sm text-muted-foreground">
              Modify your image with AI-powered transformations.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="prompt">Prompt</Label>
              <Input
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Add glasses, change smile..."
                className="col-span-2 h-8"
              />
            </div>
          </div>
        </div>
        <Button
          disabled={!activeLayer?.url || generating}
          className="w-full mt-4"
          onClick={handleModify}
        >
          {generating ? "Modifying..." : "Modify Image"}
        </Button>
      </PopoverContent>
    </Popover>
  )
}