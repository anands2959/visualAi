export async function checkImageProcessing(url: string) {
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      cache: 'no-cache'
    })

    // Check for specific status codes
    if (response.ok) {
      const contentType = response.headers.get('content-type')
      // Verify it's an image
      if (contentType && contentType.startsWith('image/')) {
        const contentLength = response.headers.get('content-length')
        // Ensure the image has actual content
        if (contentLength && parseInt(contentLength) > 0) {
          return true
        }
      }
    } else if (response.status === 404) {
      // Image not yet processed
      return false
    } else if (response.status >= 500) {
      // Server error, throw to trigger retry
      throw new Error(`Server error: ${response.status}`)
    }
    return false
  } catch (error) {
    if (error instanceof Error && error.message.includes('Server error')) {
      throw error // Re-throw server errors to trigger retry
    }
    return false // Network or other errors
  }
}
