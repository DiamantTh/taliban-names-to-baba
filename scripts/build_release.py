#!/usr/bin/env python3
"""Build the preferred Manifest V2 ZIP package for Firefox."""

from __future__ import annotations

import argparse
import json
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PACKAGE_FILES = ("README.md", "LICENSE", "src/background.js", "src/content.js",
                 "src/options.css", "src/options.html", "src/options.js")


def build(output_dir: Path) -> Path:
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    if manifest.get("manifest_version") != 2:
        raise ValueError("The preferred release manifest must remain Manifest V2.")
    version = manifest["version"]
    archive = output_dir / f"taliban-names-to-baba-v{version}-firefox.zip"
    output_dir.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED) as package:
        package.writestr("manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
        for relative_path in PACKAGE_FILES:
            path = ROOT / relative_path
            if not path.is_file():
                raise FileNotFoundError(f"Required release file is missing: {relative_path}")
            package.write(path, relative_path)

    return archive


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist")
    args = parser.parse_args()

    print(build(args.output.resolve()))


if __name__ == "__main__":
    main()
