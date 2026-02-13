console.log('[GTS] Background Service Worker Loaded')

// 1. Setup Side Panel Behavior on Install
chrome.runtime.onInstalled.addListener(() => {
  console.log('[GTS] Extension Installed')
  
  // Use camelCase 'sidePanel' as permission, but the API object is chrome.sidePanel
  if (chrome.sidePanel && typeof chrome.sidePanel.setPanelBehavior === 'function') {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
      .then(() => console.log('[GTS] Panel behavior set: openPanelOnActionClick = true'))
      .catch((error: any) => console.error('[GTS] Failed to set panel behavior:', error))
  } else {
    // If this log appears, the browser does NOT support the Side Panel API
    console.error('[GTS] chrome.sidePanel API not available! Check permissions or browser version.')
  }
})

// 2. Explicit Fallback: Open Side Panel on Action Click
chrome.action.onClicked.addListener((tab) => {
  console.log('[GTS] Action clicked', tab)
  if (tab.windowId) {
    // Attempt to open side panel programmatically (Chrome 116+)
    if (chrome.sidePanel && typeof chrome.sidePanel.open === 'function') {
      chrome.sidePanel.open({ windowId: tab.windowId })
        .catch((err) => console.error('[GTS] Failed to open side panel:', err))
    } else {
      console.warn('[GTS] chrome.sidePanel.open is not available.')
    }
  }
})

// 3. Message Handling
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[GTS] Message received:', request)
  
  if (request.action === 'CAPTURE_VISIBLE_TAB') {
    if (!sender.tab || typeof sender.tab.windowId === 'undefined') {
      console.error('[GTS] Sender tab or windowId is missing')
      sendResponse({ error: 'Invalid sender tab' })
      return true
    }

    chrome.tabs.captureVisibleTab(
      sender.tab.windowId,
      { format: 'png' },
      (dataUrl) => {
        if (chrome.runtime.lastError) {
          console.error('[GTS] Capture failed:', chrome.runtime.lastError)
          sendResponse({ error: chrome.runtime.lastError.message })
        } else {
          console.log('[GTS] Capture successful')
          sendResponse({ dataUrl })
        }
      }
    )
    return true
  }
})