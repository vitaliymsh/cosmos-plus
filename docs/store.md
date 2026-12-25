# Chrome Web Store

Run `python3 scripts/pack.py` and zip `dist/chrome`. The archive contains `manifest.json`, `content.js`, `background.js`, and `icons/`.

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

`downloads` is used to save a file the user asked for. `downloads.open` opens that file. Nothing is uploaded.

## Single purpose

Lets a person viewing cosmos.so save or copy the images already shown on the page.

## Screenshot

The store requires one screenshot, 1280×800 or 640×400. Capture the right-click menu on an image after loading this version.

## Publishing

Upload the first package in the [Developer Dashboard](https://chrome.google.com/webstore/devconsole), including the listing and the privacy tab. Turn on 2-step verification for the Google account. A brand-new item has to be created there by hand, since the API has no method to create one; cosmos+ already exists, so from here every version uploads itself. The listing text and screenshot stay dashboard-only either way.

After that you can either upload each version by hand, or let `publish-chrome.yml` do it: on a push that changes `manifest.json`, `content.js`, `background.js`, `icons/`, or the pack scripts it raises the patch version in `manifest.json`, packs `dist/chrome`, uploads it, and commits the new version with `[skip ci]` so the bump does not publish again. If any secret below is missing it warns and skips instead of failing, so a clone without credentials stays green.

To upload by hand, take the Chrome zip from the `build.yml` run, or run `python3 scripts/pack.py` and zip `dist/chrome`.

Create an OAuth client and a refresh token with the scope `https://www.googleapis.com/auth/chromewebstore`, as described in [Use the Chrome Web Store API](https://developer.chrome.com/docs/webstore/using-api). Leave the consent screen in production. A testing screen expires the refresh token after seven days.

Only for the automated path, add these repository secrets. Uploading by hand needs none of them:

| Secret | Where to copy it |
| --- | --- |
| `CWS_CLIENT_ID` | OAuth client |
| `CWS_CLIENT_SECRET` | OAuth client |
| `CWS_REFRESH_TOKEN` | Token from the scope above |
| `CWS_PUBLISHER_ID` | Account page in the Developer Dashboard |
| `CWS_EXTENSION_ID` | The item id, 32 characters |
