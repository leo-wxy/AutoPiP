(function installAutoPiP(global) {
  "use strict";

  if (global.top !== global.self || !global.AutoPiP) return;

  const LOG_PREFIX = "[Auto PiP]";
  const ACTIVE_VIDEO_EVENT = "auto-pip:active-video";
  const YIELD_VIDEO_EVENT = "auto-pip:yield-video";
  let activeVideo = null;

  function primaryVideo() {
    return global.AutoPiP.selectPrimaryVideo(document);
  }

  async function enterPictureInPicture(details = {}) {
    const video = primaryVideo();
    if (!video || document.pictureInPictureElement) return;
    if (!document.pictureInPictureEnabled) return;

    try {
      await video.requestPictureInPicture();
      console.info(LOG_PREFIX, "entered", {
        reason: details.reason ?? "media-session",
        currentTime: Math.round(video.currentTime),
      });
    } catch (error) {
      console.warn(LOG_PREFIX, "entry rejected", error);
    }
  }

  function registerAutoPiPHandler() {
    if (!navigator.mediaSession?.setActionHandler) return;
    try {
      navigator.mediaSession.setActionHandler(
        "enterpictureinpicture",
        enterPictureInPicture
      );
    } catch (error) {
      console.warn(LOG_PREFIX, "Media Session Auto PiP unavailable", error);
    }
  }

  function announceActiveVideo(event) {
    const video = event.target;
    if (!(video instanceof HTMLVideoElement)) return;
    if (global.AutoPiP.scoreVideo(video, {
      width: global.innerWidth,
      height: global.innerHeight,
    }) <= 0) return;

    if (activeVideo && activeVideo !== video && !activeVideo.paused) {
      activeVideo.pause();
    }
    activeVideo = video;
    document.dispatchEvent(new CustomEvent(ACTIVE_VIDEO_EVENT));
  }

  async function yieldActiveVideo() {
    const video = activeVideo ?? primaryVideo();
    if (!video) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      }
    } catch (error) {
      console.warn(LOG_PREFIX, "PiP handoff rejected", error);
    } finally {
      video.pause();
      console.info(LOG_PREFIX, "yielded to a newer video", {
        currentTime: Math.round(video.currentTime),
      });
    }
  }

  document.addEventListener("playing", (event) => {
    registerAutoPiPHandler();
    announceActiveVideo(event);
  }, true);
  document.addEventListener("loadedmetadata", registerAutoPiPHandler, true);
  document.addEventListener(YIELD_VIDEO_EVENT, yieldActiveVideo);

  registerAutoPiPHandler();
  console.info(LOG_PREFIX, "ready");
})(globalThis);
