#!/usr/bin/env python3
"""Build unpacked Chrome and Firefox trees from the shared sources."""

import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
SHARED = ("content.js", "background.js", "icons")


def copy_shared(target):
    if target.exists():
        shutil.rmtree(target)
    target.mkdir(parents=True)
    for name in SHARED:
        src = ROOT / name
        dest = target / name
        if src.is_dir():
            shutil.copytree(src, dest)
        else:
            shutil.copy2(src, dest)


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2) + "\n")


def chrome_manifest():
    return json.loads((ROOT / "manifest.json").read_text())


def firefox_manifest():
    manifest = chrome_manifest()
    overlay = json.loads((ROOT / "manifest.firefox.json").read_text())
    manifest.update(overlay)
    return manifest


def main():
    chrome = DIST / "chrome"
    firefox = DIST / "firefox"
    copy_shared(chrome)
    copy_shared(firefox)
    write_json(chrome / "manifest.json", chrome_manifest())
    write_json(firefox / "manifest.json", firefox_manifest())
    print(chrome)
    print(firefox)


if __name__ == "__main__":
    main()
