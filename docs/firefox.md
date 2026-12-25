# Firefox

Run `python3 scripts/pack.py`. The unpacked add-on is `dist/firefox`. To publish by
hand, zip that directory and upload it; normally the workflow does it.

`manifest.json` holds what Firefox shares with Chrome. `manifest.firefox.json`
overlays the Firefox background script instead of a service worker, the Gecko
add-on id `@cosmos-plus`, the data collection declaration, and the version Firefox
ships. The id identifies the add-on across updates, so leave it unchanged once the
add-on is on addons.mozilla.org.

Temporary loading is in the [README](../README.md). Firefox 140 or later is required.

## Listing

- Name: cosmos+
- Summary: Download, copy, or zip the images and video frames you are already viewing on cosmos.so.
- Category: Photos, Music & Videos, or Download Management
- Tags: cosmos, download, image, save, zip
- License: MIT, the [LICENSE](../LICENSE) in this repository
- Homepage: https://github.com/vitaliymsh/cosmos-plus
- Support email: vitaliymsh@gmail.com
- Privacy policy: [privacy.md](privacy.md)
- Data collection: none. The extension uploads nothing, so the manifest declares
  `data_collection_permissions` as `none`, and that answer has to match in the form.

## Description

cosmos+ adds save actions to the cosmos.so right-click menu. It is not affiliated
with Cosmos.

Right-click an image or video frame to download the stored file or copy it.
Download opens the file when it finishes. View canvas, Visual search, Source, and
Report stay as the site provides them.

Drag-select the way Cosmos does. Download zip is added to that bar, next to Save,
and packs the marked pictures.

The extension runs only on cosmos.so. It does not send images or account data
anywhere. The description can match [docs/store.md](store.md).

## Notes to reviewer

No network requests leave the browser: the downloads use the image URLs the page
already loaded, and the zip is assembled in the page.

To test, open https://www.cosmos.so in a normal tab, right-click any image and pick
Download. The file lands in the download folder and opens. Copy puts a PNG on the
clipboard. To test Download zip, press on empty space, drag across a few tiles,
then use Download zip in the selection bar that appears.

`downloads.open` is called only for downloads this extension started, never for
files the user saved by other means.

## Source code

No bundler, transpiler, or minifier. The uploaded files are the source. Only the
manifest is generated, from `manifest.json` plus `manifest.firefox.json`, so
`python3 scripts/pack.py` reproduces the package exactly.

## Publishing

Upload the zip by hand at [addons.mozilla.org/developers](https://addons.mozilla.org/developers/): take the Firefox zip from the `build.yml` run, or run `python3 scripts/pack.py` and zip `dist/firefox`. Mozilla signs it there, so no API keys are needed.

To let `publish-firefox.yml` submit for you instead, add the two secrets below. Until they exist the workflow warns and skips rather than failing. Once they do, a push to `main` that changes `manifest.firefox.json`, `manifest.json`, `content.js`, `background.js`, `icons/`, or the pack scripts raises the patch version in `manifest.firefox.json`, packs `dist/firefox`, submits it with `web-ext sign --channel listed`, and commits the new version with `[skip ci]` so the bump does not publish again.

Create API credentials under [Manage API Keys](https://addons.mozilla.org/developers/addon/api/key/) on the AMO developer hub, then add them as repository secrets:

| Secret | Where to copy it |
| --- | --- |
| `AMO_JWT_ISSUER` | JWT issuer from the API key page |
| `AMO_JWT_SECRET` | JWT secret from the same page |

The listing fields travel with the submission: `scripts/amo-metadata.json` carries
the name, summary, category, MIT license, homepage, support email, and privacy
policy, and `web-ext sign --amo-metadata` sends it, so the first upload fills the
listing instead of leaving it for the dashboard.
