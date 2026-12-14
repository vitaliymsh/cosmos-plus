<img src="assets/icon.svg" width="64" height="64" alt="">

# Cosmos Download

Chrome extension that replaces the cosmos.so right-click menu. Their menu only offers **Copy link** and blocks the browser one. This one offers:

- **Download** — starts immediately and opens the file when it finishes
- **Copy image** — the same full file, on the clipboard. A video uses the frame on screen
- **View canvas**, **Visual search**, **Source**, and **Report** — the rest of their menu, unchanged

A resize like `?format=webp&w=400` is removed. A `rect` crop is kept, because that is the picture on screen. Requesting a larger `w` makes the CDN upscale, so this extension does not.

## Install

1. Open `chrome://extensions`
2. Turn on **Developer mode**
3. **Load unpacked** and choose this folder
4. Right-click an image on [cosmos.so](https://www.cosmos.so/explore)

Hold the right mouse button on an image or video frame to select several. More clicks add to the selection. **Download zip** in the top-right bar saves them together. The clipboard can only hold one image, so a set is a zip rather than a copy.

Reload the extension from that page after updating these files.
