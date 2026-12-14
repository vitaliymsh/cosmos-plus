<img src="icons/icon.svg" width="64" height="64" alt="">

# cosmos+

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

Drag across the page the way Cosmos already does. **Download zip** appears on their selection bar, next to Save, and uses the pictures they marked. It goes away with that bar. The clipboard can only hold one image, so a set is a zip rather than a copy.

Reload the extension from that page after updating these files.
