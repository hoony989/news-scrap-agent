console.log('Global Trend Summarizer Content Script Loaded')

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'START_CAPTURE') {
    startCaptureProcess().then((data) => {
      sendResponse({ status: 'done', data })
    }).catch((err) => {
      console.error('Capture failed:', err)
      sendResponse({ status: 'error', message: err.message })
    })
    return true // Keep channel open for async response
  }
})

async function startCaptureProcess() {
  const totalHeight = document.body.scrollHeight
  const viewportHeight = window.innerHeight
  let currentScroll = 0
  const snapshots: string[] = []

  // Hide scrollbars for cleaner capture
  const originalOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'

  try {
    while (currentScroll < totalHeight) {
      window.scrollTo(0, currentScroll)
      await new Promise(resolve => setTimeout(resolve, 500)) // Wait for render/sticky headers

      // Notify background/sidepanel to capture visible tab
      const response = await chrome.runtime.sendMessage({ action: 'CAPTURE_VISIBLE_TAB' })
      if (response && response.dataUrl) {
        snapshots.push(response.dataUrl)
      }

      currentScroll += viewportHeight
    }

    // Restore scrollbars
    document.body.style.overflow = originalOverflow
    window.scrollTo(0, 0)

    return { 
      snapshots,
      totalHeight,
      viewportHeight
    }

  } catch (e) {
    document.body.style.overflow = originalOverflow
    throw e
  }
}