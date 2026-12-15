# Chrome Web Store

Upload `dist/cosmos-plus-1.0.0.zip`. The archive contains `manifest.json`, `content.js`, `background.js`, and `icons/`.

## Fields

- Name: cosmos+
- Summary: Download, copy, or zip the images and video frames you are already viewing on cosmos.so.
- Category: Productivity
- Language: English

## Description

cosmos+ adds save actions to the cosmos.so right-click menu. It is not affiliated with Cosmos.

Right-click an image or video frame to download the stored file or copy it. Download opens the file when it finishes. View canvas, Visual search, Source, and Report stay as the site provides them.

Drag-select the way Cosmos does. Download zip is added to that bar, next to Save, and packs the marked pictures.

The extension runs only on cosmos.so. It does not send images or account data anywhere.

## Privacy

In the privacy tab, state that the extension does not collect user data.

`downloads` is used to save a file the user asked for and to open it. Nothing is uploaded.

## Single purpose

Lets a person viewing cosmos.so save or copy the images already shown on the page.

## Screenshot

The store requires one screenshot, 1280×800 or 640×400. Capture the right-click menu on an image after loading this version.

## Publishing

The first package has to be uploaded in the [Developer Dashboard](https://chrome.google.com/webstore/devconsole). The API cannot create an item. Fill in the listing and the privacy tab there, and turn on 2-step verification for the Google account.

After that, a tag such as `v1.0.1` runs `.github/workflows/publish.yml`. Raise `version` in `manifest.json` before the tag. The store rejects an upload whose version is not higher than the one already published.

Create an OAuth client and a refresh token with the scope `https://www.googleapis.com/auth/chromewebstore`, as described in [Use the Chrome Web Store API](https://developer.chrome.com/docs/webstore/using-api). Leave the consent screen in production. A testing screen expires the refresh token after seven days.

Add these repository secrets:

| Secret | Where to copy it |
| --- | --- |
| `CWS_CLIENT_ID` | OAuth client |
| `CWS_CLIENT_SECRET` | OAuth client |
| `CWS_REFRESH_TOKEN` | Token from the scope above |
| `CWS_PUBLISHER_ID` | Account page in the Developer Dashboard |
| `CWS_EXTENSION_ID` | The item id, 32 characters |

`workflow_dispatch` on the Publish workflow uploads the current `main` commit the same way.
