#!/usr/bin/env python3
"""Derive a gallery thumbnail for an imported/intaked artwork file.

Usage: python make_thumbnail.py <source-image> <output-jpg> [width-px]

Preserves aspect ratio; JPEG q85. Used at artwork intake (M03/M08 R8) so the
protected artwork route's thumbnail allowlist has a real derivative file.
Requires Pillow (isolated venv is fine).
"""
import hashlib
import sys
from pathlib import Path

from PIL import Image


def main() -> int:
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    width = int(sys.argv[3]) if len(sys.argv) > 3 else 420
    im = Image.open(src).convert("RGB")
    w, h = im.size
    height = round(h * width / w)
    im.resize((width, height), Image.LANCZOS).save(out, quality=85)
    data = out.read_bytes()
    print(f"{out.name}: {len(data)} bytes, sha256 {hashlib.sha256(data).hexdigest()}, {width}x{height}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
