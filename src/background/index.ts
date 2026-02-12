console.log('Global Trend Summarizer Background Service Worker Loaded')

chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_SIDEBAR' })
      .catch((err) => console.warn('Could not send toggle message:', err))
  }
})

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'CAPTURE_VISIBLE_TAB') {
    if (!sender.tab || typeof sender.tab.windowId === 'undefined') {
      console.error('Sender tab or windowId is missing')
      sendResponse({ error: 'Invalid sender tab' })
      return true
    }

    chrome.tabs.captureVisibleTab(
      sender.tab.windowId,
      { format: 'png' },
      (dataUrl) => {
        if (chrome.runtime.lastError) {
          console.error('Capture failed:', chrome.runtime.lastError)
          sendResponse({ error: chrome.runtime.lastError.message })
        } else {
          sendResponse({ dataUrl })
        }
      }
    )
    return true
  }
})