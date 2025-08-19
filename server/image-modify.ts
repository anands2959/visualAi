import cloudinary from "cloudinary"

export async function modifyImage(imageUrl: string, prompt: string) {
  try {
    // Extract public ID and version from the URL
    const urlParts = imageUrl.split("/upload/")
    if (urlParts.length !== 2) {
      throw new Error("Invalid image URL format")
    }

    // Construct the modification URL with the generative edit transformation
    const modifyUrl = `${urlParts[0]}/upload/e_generative_replace:prompt_${encodeURIComponent(prompt)}/${urlParts[1]}`

    return {
      success: true,
      url: modifyUrl
    }
  } catch (error) {
    console.error("Error modifying image:", error)
    return {
      success: false,
      error: "Failed to modify image"
    }
  }
}