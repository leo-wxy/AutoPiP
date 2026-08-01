(function installAutoPiPCoordinator(global) {
  "use strict";

  const ACTIVE_VIDEO_EVENT = "auto-pip:active-video";
  const YIELD_VIDEO_EVENT = "auto-pip:yield-video";

  function recipientTabIds(tabs, activeTabId) {
    return tabs
      .map((tab) => tab.id)
      .filter((tabId) => Number.isInteger(tabId) && tabId !== activeTabId);
  }

  function manualResultSummary(results) {
    const frameResults = results
      .map((entry) => entry.result)
      .filter(Boolean);
    if (frameResults.some((result) => result.opened)) return "opened";
    if (frameResults.some((result) => result.error === "NotAllowedError")) {
      return "not-allowed";
    }
    if (frameResults.some((result) => result.error)) return "failed";
    return "no-video";
  }

  async function requestManualPictureInPicture() {
    const videos = [...document.querySelectorAll("video")];
    let selected = null;
    let selectedArea = 0;

    for (const video of videos) {
      if (video.paused || video.ended || video.disablePictureInPicture) continue;
      if (!video.videoWidth || !video.videoHeight) continue;
      const rect = video.getBoundingClientRect();
      const area = Math.max(rect.width, 0) * Math.max(rect.height, 0);
      if (area > selectedArea) {
        selected = video;
        selectedArea = area;
      }
    }

    if (!selected) return { opened: false, error: null };
    try {
      await selected.requestPictureInPicture();
      return { opened: true, error: null };
    } catch (error) {
      return { opened: false, error: error?.name ?? "UnknownError" };
    }
  }

  async function openManualPictureInPicture(tab) {
    if (!Number.isInteger(tab.id)) return;

    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id, allFrames: true },
        world: "MAIN",
        func: requestManualPictureInPicture,
      });
      const status = manualResultSummary(results);
      const titles = {
        opened: "Picture-in-Picture opened",
        "not-allowed": "Chrome blocked Picture-in-Picture on this frame",
        failed: "Picture-in-Picture failed on this page",
        "no-video": "No playing video found on this page",
      };
      await chrome.action.setTitle({ tabId: tab.id, title: titles[status] });
    } catch (error) {
      console.warn("[Auto PiP] manual entry failed", error);
    }
  }

  function yieldOtherTabs(activeTabId) {
    chrome.tabs.query({}, (tabs) => {
      for (const tabId of recipientTabIds(tabs, activeTabId)) {
        chrome.tabs.sendMessage(tabId, { type: YIELD_VIDEO_EVENT }).catch(() => {});
      }
    });
  }

  if (global.chrome?.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((message, sender) => {
      if (message?.type !== ACTIVE_VIDEO_EVENT) return;
      if (!Number.isInteger(sender.tab?.id)) return;
      yieldOtherTabs(sender.tab.id);
    });
  }

  if (global.chrome?.action?.onClicked) {
    chrome.action.onClicked.addListener(openManualPictureInPicture);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { manualResultSummary, recipientTabIds };
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
