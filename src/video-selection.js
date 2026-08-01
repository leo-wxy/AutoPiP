(function installVideoSelection(global) {
  "use strict";

  const MIN_WIDTH = 200;
  const MIN_HEIGHT = 112;

  function visibleArea(rect, viewport) {
    const left = Math.max(rect.left, 0);
    const top = Math.max(rect.top, 0);
    const right = Math.min(rect.right, viewport.width);
    const bottom = Math.min(rect.bottom, viewport.height);
    return Math.max(right - left, 0) * Math.max(bottom - top, 0);
  }

  function scoreVideo(video, viewport) {
    if (!video || video.paused || video.ended || video.muted) return 0;
    if (Number(video.volume) <= 0 || Number(video.readyState) < 2) return 0;
    if (video.disablePictureInPicture) return 0;
    if (Number(video.videoWidth) <= 0 || Number(video.videoHeight) <= 0) return 0;

    const rect = video.getBoundingClientRect?.();
    if (!rect || rect.width < MIN_WIDTH || rect.height < MIN_HEIGHT) return 0;

    const style = global.getComputedStyle?.(video);
    if (style?.display === "none" || style?.visibility === "hidden") return 0;

    return visibleArea(rect, viewport);
  }

  function selectPrimaryVideo(document, viewport = {}) {
    const resolvedViewport = {
      width: viewport.width ?? global.innerWidth ?? 0,
      height: viewport.height ?? global.innerHeight ?? 0,
    };

    let selected = null;
    let selectedScore = 0;
    for (const video of document.querySelectorAll("video")) {
      const score = scoreVideo(video, resolvedViewport);
      if (score > selectedScore) {
        selected = video;
        selectedScore = score;
      }
    }
    return selected;
  }

  const api = { scoreVideo, selectPrimaryVideo };
  global.AutoPiP = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
