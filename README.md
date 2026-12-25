<img src="icons/icon.svg" width="64" height="64" alt="">

# cosmos+

Browser extension for saving images and video frames on [cosmos.so](https://www.cosmos.so).

## Install

### Chrome

1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Load unpacked and select this directory.
4. Reload the extension there after you change these files.

### Firefox

1. Run `python3 scripts/pack.py`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Load Temporary Add-on and select `dist/firefox/manifest.json`.
4. Run the pack script again after you change these files.

Usage is in [docs/usage.md](docs/usage.md). The Chrome store listing is in [docs/store.md](docs/store.md). Firefox notes are in [docs/firefox.md](docs/firefox.md).

## Publishing

`build.yml` runs `scripts/pack.py` on every push and uploads both zips as a run
artifact; pushing a tag also attaches them to that release. Upload them by hand in
each store, or add the repository secrets listed in [docs/store.md](docs/store.md)
and [docs/firefox.md](docs/firefox.md) to let `publish-chrome.yml` and
`publish-firefox.yml` do it. Both stay dormant, and warn instead of failing, until
those secrets exist.

## License

[MIT](LICENSE).
