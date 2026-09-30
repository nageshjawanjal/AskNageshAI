chrome.runtime.onInstalled.addListener(() => {
  console.log("Ask Nagesh Job Assistant installed.");
});

chrome.sidePanel.setPanelBehavior({
  openPanelOnActionClick: true
}).catch((error) => {
  console.error("Unable to configure side panel:", error);
});
