console.log('Global Trend Summarizer Content Script Loaded')

let sidebarIframe: HTMLIFrameElement | null = null

function toggleSidebar() {
  if (sidebarIframe) {
    sidebarIframe.remove()
    sidebarIframe = null
  } else {
    sidebarIframe = document.createElement('iframe')
    sidebarIframe.src = chrome.runtime.getURL('index.html')
    sidebarIframe.style.cssText = `
      position: fixed;
      top: 0;
      right: 0;
      width: 400px;
      height: 100vh;
      border: none;
      z-index: 2147483647;
      box-shadow: -2px 0 10px rgba(0,0,0,0.5);
      background-color: #0f172a;
    `
    document.body.appendChild(sidebarIframe)
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'TOGGLE_SIDEBAR') {
    toggleSidebar()
    sendResponse({ status: 'toggled' })
    return
  }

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
  
  // Hide sidebar during capture if present
  const wasSidebarVisible = !!sidebarIframe
  if (sidebarIframe) sidebarIframe.style.display = 'none'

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
    
    // Restore sidebar
    if (wasSidebarVisible && sidebarIframe) sidebarIframe.style.display = 'block'

    return { 
      snapshots,
      totalHeight,
      viewportHeight
    }

  } catch (e) {
    document.body.style.overflow = originalOverflow
    if (wasSidebarVisible && sidebarIframe) sidebarIframe.style.display = 'block'
    throw e
  }
}