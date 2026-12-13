#!/usr/bin/env python3
"""Generate the browser resource manifest; no build step or dependencies."""

import argparse
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
BEGIN = "<!-- BEGIN GENERATED CACHE REVISION -->"
END = "<!-- END GENERATED CACHE REVISION -->"


def runtime_modules(root):
    # All browser modules currently live at the project root. Node tests do not
    # belong in the browser import map.
    return sorted(p.name for p in root.glob("*.js") if not p.name.endswith(".test.js"))


def revision_for(root, modules):
    files = sorted([*modules, "style.css", *(
        p.relative_to(root).as_posix() for p in (root / "locales").glob("*.json")
    )])
    if "game.js" not in modules or "locales/en.json" not in files or "locales/fi.json" not in files:
        raise ValueError("Missing game entry point or required localization catalogue")
    # Normalize newlines so Windows and Linux checkouts produce the same hash.
    digest = hashlib.sha256()
    for name in files:
        data = (root / name).read_bytes().replace(b"\r\n", b"\n")
        digest.update(name.encode("utf-8") + b"\0")
        digest.update(hashlib.sha256(data).digest())
    return digest.hexdigest()[:16]


def generate(root):
    html_path = root / "index.html"
    html = html_path.read_text(encoding="utf-8")
    modules = runtime_modules(root)
    revision = revision_for(root, modules)
    imports = {f"./{name}": f"./{name}?v={revision}" for name in modules}
    manifest = json.dumps({"imports": imports}, indent=2, ensure_ascii=False)
    block = (
        f'{BEGIN}\n'
        f'<link rel="stylesheet" href="style.css?v={revision}">\n'
        f'<script type="importmap">\n{manifest}\n</script>\n'
        f'{END}'
    )
    pattern = re.escape(BEGIN) + r'.*?' + re.escape(END)
    previous = re.findall(pattern, html, flags=re.DOTALL)
    if len(previous) != 1:
        raise ValueError("Expected exactly one generated cache revision block in index.html")
    old_revision = re.search(r'style\.css\?v=([a-f0-9]+)', previous[0])
    updated = html.replace(previous[0], block, 1)
    return html, updated, old_revision.group(1) if old_revision else "unversioned", revision


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if the committed manifest is stale; do not write files.")
    args = parser.parse_args()
    original, updated, old_revision, revision = generate(ROOT)
    if original == updated:
        print(f"Cache revision up to date: {revision}")
        return 0
    if args.check:
        print(f"Cache revision stale: {old_revision} -> {revision}. Run python scripts/update_cache_revision.py")
        return 1
    # Write UTF-8 without a BOM and use LF on every platform.
    with (ROOT / "index.html").open("w", encoding="utf-8", newline="\n") as stream:
        stream.write(updated)
    print(f"Cache revision updated: {old_revision} -> {revision}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
