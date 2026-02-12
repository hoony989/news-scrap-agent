export async function stitchSnapshots(
  snapshots: string[],
  totalHeight: number,
  viewportHeight: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      reject(new Error('Could not get canvas context'))
      return
    }

    // Load first image to get width
    const firstImage = new Image()
    firstImage.onload = () => {
      canvas.width = firstImage.width
      canvas.height = totalHeight * (firstImage.width / window.innerWidth) // Adjust for device pixel ratio or zoom if needed
      // Actually, simple scaling: totalHeight relative to viewportHeight
      // But captureVisibleTab returns actual pixel dimensions (e.g. 2x on retina)
      // We need to scale totalHeight to match the image scale factor
      const scaleFactor = firstImage.height / viewportHeight
      canvas.height = totalHeight * scaleFactor

      let imagesLoaded = 0
      
      snapshots.forEach((snapshot, index) => {
        const img = new Image()
        img.onload = () => {
          // Draw at correct Y position
          // But wait, images are full viewport height usually (except maybe last one)
          // We just stack them.
          // However, captureVisibleTab might include scrollbars if not hidden (we hid them)
          // Also sticky headers might be duplicated.
          // For MVP, we assume simple stacking.
          // Improve: crop sticky headers? (Too complex for MVP)
          
          const yPos = index * viewportHeight * scaleFactor
          ctx.drawImage(img, 0, yPos)
          
          imagesLoaded++
          if (imagesLoaded === snapshots.length) {
            resolve(canvas.toDataURL('image/jpeg', 0.8)) // JPEG for smaller size
          }
        }
        img.onerror = reject
        img.src = snapshot
      })
    }
    firstImage.onerror = reject
    firstImage.src = snapshots[0]
  })
}