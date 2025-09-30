// ChessPal Extension Background Script

chrome.runtime.onInstalled.addListener(() => {
  console.log('ChessPal extension installed');
  
  // Set default settings
  chrome.storage.local.set({
    extensionEnabled: true,
    difficulty: 4,
    coachMode: true,
    playfulFeedback: true
  });
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // Open Chess.com if not already there
  if (!tab.url.includes('chess.com')) {
    chrome.tabs.create({url: 'https://chess.com'});
  }
});

// Listen for tab updates to inject content script
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && 
      (tab.url.includes('chess.com') || tab.url.includes('www.chess.com'))) {
    
    chrome.storage.local.get(['extensionEnabled'], (result) => {
      if (result.extensionEnabled !== false) {
        // Extension is enabled, content script will auto-inject
        console.log('ChessPal: Ready on Chess.com');
      }
    });
  }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getSettings') {
    chrome.storage.local.get(['difficulty', 'coachMode', 'playfulFeedback'], (result) => {
      sendResponse(result);
    });
    return true;
  }
  
  if (request.action === 'saveSettings') {
    chrome.storage.local.set(request.settings, () => {
      sendResponse({success: true});
    });
    return true;
  }
});