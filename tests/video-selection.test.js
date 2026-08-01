const test = require("node:test");
const assert = require("node:assert/strict");
const { scoreVideo, selectPrimaryVideo } = require("../src/video-selection.js");

const viewport = { width: 1440, height: 900 };

function makeVideo(overrides = {}) {
  const rect = overrides.rect ?? {
    left: 0,
    top: 0,
    right: 960,
    bottom: 540,
    width: 960,
    height: 540,
  };

  return {
    paused: false,
    ended: false,
    muted: false,
    volume: 1,
    readyState: 4,
    disablePictureInPicture: false,
    videoWidth: 1920,
    videoHeight: 1080,
    getBoundingClientRect: () => rect,
    ...overrides,
  };
}

test("selects the largest eligible playing video", () => {
  const small = makeVideo({
    rect: { left: 0, top: 0, right: 320, bottom: 180, width: 320, height: 180 },
  });
  const main = makeVideo();
  const document = { querySelectorAll: () => [small, main] };

  assert.equal(selectPrimaryVideo(document, viewport), main);
});

test("rejects paused, muted, tiny, and PiP-disabled videos", () => {
  assert.equal(scoreVideo(makeVideo({ paused: true }), viewport), 0);
  assert.equal(scoreVideo(makeVideo({ muted: true }), viewport), 0);
  assert.equal(scoreVideo(makeVideo({ disablePictureInPicture: true }), viewport), 0);
  assert.equal(
    scoreVideo(makeVideo({
      rect: { left: 0, top: 0, right: 120, bottom: 68, width: 120, height: 68 },
    }), viewport),
    0
  );
});

test("rejects videos completely outside the visible viewport", () => {
  const offscreen = makeVideo({
    rect: {
      left: 1600,
      top: 1000,
      right: 2560,
      bottom: 1540,
      width: 960,
      height: 540,
    },
  });

  assert.equal(scoreVideo(offscreen, viewport), 0);
});
