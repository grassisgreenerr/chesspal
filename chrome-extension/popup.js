// ChessPal Extension Popup Script

document.addEventListener('DOMContentLoaded', function() {
  const openChessComBtn = document.getElementById('open-chesscom');
  const toggleExtensionBtn = document.getElementById('toggle-extension');
  const openWebAppBtn = document.getElementById('open-webapp');
  const chesscomStatus = document.getElementById('chesscom-status');
  
  // Check if current tab is Chess.com
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    const currentTab = tabs[0];
    if (currentTab.url && (currentTab.url.includes('chess.com') || currentTab.url.includes('www.chess.com'))) {
      chesscomStatus.textContent = 'Detected';
      chesscomStatus.className = 'status-value status-active';
    }
  });
  
  // Open Chess.com
  openChessComBtn.addEventListener('click', function() {
    chrome.tabs.create({url: 'https://chess.com'});
    window.close();
  });
  
  // Toggle extension (placeholder - would implement enable/disable)
  toggleExtensionBtn.addEventListener('click', function() {
    // This would toggle the extension's active state
    chrome.storage.local.get(['extensionEnabled'], function(result) {
      const enabled = result.extensionEnabled !== false; // default to true
      chrome.storage.local.set({extensionEnabled: !enabled});
      
      toggleExtensionBtn.textContent = enabled ? 'Enable Extension' : 'Disable Extension';
    });
  });
  
  // Open web app
  openWebAppBtn.addEventListener('click', function() {
    chrome.tabs.create({url: 'https://e2626bea-ced9-4b76-ba5a-d57c6a9aa1ec-00-310gy8226qgrb.spock.replit.dev'});
    window.close();
  });
  
  // Initialize toggle button text
  chrome.storage.local.get(['extensionEnabled'], function(result) {
    const enabled = result.extensionEnabled !== false;
    toggleExtensionBtn.textContent = enabled ? 'Disable Extension' : 'Enable Extension';
  });
});