# Auto PiP

A Chrome 134+ Manifest V3 extension for automatic Picture-in-Picture on standard HTML5 video sites.

## Load locally

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked** and select the cloned `AutoPiP` directory.
4. Open a video site and start playback with sound.
5. Switch to another Chrome tab.
6. When Chrome asks for automatic Picture-in-Picture permission, allow it.

Returning to the source tab lets Chrome restore the video from Picture-in-Picture.

For iframe-based players that Chrome cannot open automatically, click the **Auto PiP** toolbar action or press `Alt+P` while the video is playing.

## Scope

- Runs on HTTP and HTTPS pages.
- Chooses the largest visible, audible, actively playing video.
- Ignores paused, muted, tiny, offscreen, and PiP-disabled videos.
- When a newer video starts, pauses the previous active video and preserves its progress.
- Provides a click/keyboard fallback that searches every frame in the current tab.
- Uses Chrome's Media Session automatic PiP path; it does not bypass Chrome permissions.

## Known platform limits

- Chrome may require an explicit site permission before automatic PiP becomes reliable.
- DRM, iframe-hosted media, browser policy, or a site's own PiP behavior can block entry.
- Chrome controls the PiP window position and allows only one PiP window at a time.

## Verify logic

```sh
node --test tests/video-selection.test.js
```
