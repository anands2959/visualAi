import { NextRequest, NextResponse } from "next/server"
import cloudinary from "cloudinary"
import { checkImageProcessing } from "@/server/url_process"

cloudinary.v2.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.NEXT_PUBLIC_CLOUDINARY_API_SECRET
})

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const publicId = searchParams.get("publicId")
  const quality = searchParams.get("quality")
  const resource = searchParams.get("resource_type")
  const format = searchParams.get("format")
  const activeUrl = searchParams.get("url")

  if (!publicId) {
    return new NextResponse("Missing publicId parameter", { status: 400 })
  }

  let selected = ""
  if (format && !format.toLowerCase().endsWith("png")) {
    switch (quality) {
      case "original":
        break
      case "large":
        selected = "q_80"
        break
      case "medium":
        selected = "q_50"
        break
      case "small":
        selected = "q_30"
        break
      default:
        return new NextResponse("Invalid quality parameter", { status: 400 })
    }
  }

  try {
    const parts = activeUrl!.split("/upload/")
    const url = selected
      ? `${parts[0]}/upload/${selected}/${parts[1]}`
      : activeUrl!

    // Poll the URL to check if the image is processed with exponential backoff
    let isProcessed = false
    const maxAttempts = 60 // Increased max attempts
    let delay = 500 // Start with 500ms delay
    let consecutiveErrors = 0
    const maxConsecutiveErrors = 3
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        isProcessed = await checkImageProcessing(url)
        consecutiveErrors = 0 // Reset error counter on success

        if (isProcessed) {
          break
        }
      } catch (error) {
        consecutiveErrors++
        if (consecutiveErrors >= maxConsecutiveErrors) {
          throw new Error(`Image processing failed after ${maxConsecutiveErrors} consecutive errors`)
        }
        console.warn(`Attempt ${attempt + 1}/${maxAttempts} failed:`, error)
      }
      
      // Exponential backoff with max delay of 8 seconds
      delay = Math.min(delay * 1.5, 8000)
      await new Promise((resolve) => setTimeout(resolve, delay))
    }

    if (!isProcessed) {
      throw new Error(`Image processing timed out after ${maxAttempts} attempts`)
    }
    return NextResponse.json({
      url,
      filename: `${publicId}.${quality}.${format}`,
    })
  } catch (error) {
    console.error("Error generating image URL:", error)
    return NextResponse.json(
      { error: "Error generating image URL" },
      { status: 500 }
    )
  }
}
