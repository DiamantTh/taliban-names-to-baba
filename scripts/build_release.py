#!/usr/bin/env python3
"""Build installable ZIP packages for Chrome/Chromium and Firefox."""

from __future__ import annotations

import argparse
import json
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PACKAGE_FILES = ("README.md", "LICENSE", "src/background.js", "src/content.js",
                 "src/options.css", "src/options.html", "src/options.js")


def manifest_for(browser: str) -> dict:
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    if browser == "chrome":
        background = manifest["background"]
        manifest["manifest_version"] = 3
        manifest["host_permissions"] = [
            permission for permission in manifest["permissions"] if "://" in permission
        ]
        manifest["permissions"] = [
            permission for permission in manifest["permissions"] if "://" not in permission
        ]
        manifest["optional_host_permissions"] = manifest.pop("optional_permissions", [])
        background.pop("persistent", None)
        background["service_worker"] = background.pop("scripts")[0]
        manifest.pop("browser_specific_settings", None)
    return manifest


def build(browser: str, output_dir: Path) -> Path:
    manifest = manifest_for(browser)
    version = manifest["version"]
    archive = output_dir / f"taliban-names-to-baba-v{version}-{browser}.zip"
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
    parser.add_argument("--browser", choices=("chrome", "firefox", "all"), default="all")
    parser.add_argument("--output", type=Path, default=ROOT / "dist")
    args = parser.parse_args()

    browsers = ("chrome", "firefox") if args.browser == "all" else (args.browser,)
    for browser in browsers:
        print(build(browser, args.output.resolve()))


if __name__ == "__main__":
    main()
