(function installAutoPiPBridge() {
  "use strict";

  const ACTIVE_VIDEO_EVENT = "auto-pip:active-video";
  const YIELD_VIDEO_EVENT = "auto-pip:yield-video";

  document.addEventListener(ACTIVE_VIDEO_EVENT, () => {
    chrome.runtime.sendMessage({ type: ACTIVE_VIDEO_EVENT }).catch(() => {});
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.type !== YIELD_VIDEO_EVENT) return;
    document.dispatchEvent(new CustomEvent(YIELD_VIDEO_EVENT));
  });
})();
