#!/usr/bin/env python3
"""Raise the patch version of a manifest and print the new version.

The Chrome manifest and the Firefox overlay each carry their own version, so the
two stores release independently and neither bump disturbs the other.
"""

import json
import sys
from pathlib import Path


def main():
    path = Path(sys.argv[1])
    data = json.loads(path.read_text())
    parts = [int(part) for part in data["version"].split(".")]
    while len(parts) < 3:
        parts.append(0)
    parts[2] += 1
    data["version"] = ".".join(str(part) for part in parts[:3])
    path.write_text(json.dumps(data, indent=2) + "\n")
    print(data["version"])


if __name__ == "__main__":
    main()
