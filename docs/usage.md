# Usage

## One picture

Right-click an image or a video frame on cosmos.so.

Download requests the stored file. Query parameters that resize it, such as `w` and `format`, are dropped. A `rect` value stays, since that crop is the picture on screen. Asking the CDN for a larger `w` scales the file up, so the extension does not.

The browser starts the download and opens the file when the transfer finishes. Copy puts a PNG on the clipboard. On a video, both actions use the frame on screen.

View canvas, Visual search, Source, and Report still run the site's own actions.

## Several pictures

Press on empty space, hold, and drag across the pictures. Cosmos opens its selection bar. Download zip is added to that bar, beside Save, and packs the marked pictures. The button is removed when the bar is removed.

The clipboard holds one image, so a selection is saved as a zip.

## Permissions

The `downloads` permission saves the file you asked for. `downloads.open` opens that file. The extension runs only on cosmos.so. It does not upload images or account data.
