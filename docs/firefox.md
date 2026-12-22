# Firefox

Run `python3 scripts/pack.py`. The unpacked add-on is `dist/firefox`. Zip that directory to upload it.

`manifest.json` holds the shared version. `manifest.firefox.json` adds the Firefox background script, the Gecko add-on id `@cosmos-plus`, and the data collection declaration. The add-on collects no data.

Temporary loading is in the [README](../README.md). Firefox 140 or later is required.

## Listing

- Name: cosmos+
- Summary: Download, copy, or zip the images and video frames you are already viewing on cosmos.so.
- Category: Photos, Music & Videos, or Download Management

The description can match [docs/store.md](store.md). State that the add-on does not collect user data.

`downloads` saves a file the user asked for. `downloads.open` opens that file. Nothing is uploaded.
