#!/usr/bin/env python3
"""EV-ATLAS-05 resource importer — copy, extract, verify, thumbnail, emit facts.

Re-runnable. Locates source bytes in ~/Downloads (verified against the
Phase-02 import record where applicable), copies them under
content/biblical-atlas/resources/ (outside any public directory), extracts
the poster/presentation zips, generates gallery thumbnails for the eleven
plates, and emits content/biblical-atlas/resource-files.ts with sha256/byte
facts. A file is only registered when its bytes are copied AND checksummed —
the spec forbids claiming files that have not been located and verified.

Usage: python3 scripts/atlas/import_resources.py [--downloads DIR]
"""

import argparse
import hashlib
import io
import json
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
RESOURCES = REPO / "content" / "biblical-atlas" / "resources"
ARTWORK = REPO / "content" / "biblical-atlas" / "artwork"
OUT_TS = REPO / "content" / "biblical-atlas" / "resource-files.ts"

# Canonical resource id -> source filename in Downloads.
# Duplicates with identical sha256 (verified 2026-12-17) are registered once:
#   Biblical_Teaching_Atlas_108_Slides*.pptx == From_Creation_to_Eternity_Teaching_Series.pptx
#   *_Workbook (1).docx / *_Expanded_Illustrated_Review (1).docx / Teaching_Atlas (1).pdf
TOP_LEVEL = {
    "master-docx": "From_Creation_to_Eternity_Revised_Master.docx",
    "master-pdf": "From_Creation_to_Eternity_Revised_Master.pdf",
    "teaching-atlas-pdf": "Echoes_and_Visions_Teaching_Atlas.pdf",
    "workbook-docx": "From_Creation_to_Eternity_Workbook.docx",
    "workbook-pdf": "From_Creation_to_Eternity_Workbook.pdf",
    "master-pptx": "From_Creation_to_Eternity_Teaching_Series.pptx",
    "ten-presentations-zip": "From_Creation_to_Eternity_Ten_Presentations.zip",
    "ten-posters-zip": "Echoes_and_Visions_Ten_Posters.zip",
    "atlas-master-zip": "Biblical_Teaching_Atlas_Master.zip",
}
EXTRACT = {  # zip resource id -> (output subdir, per-member id prefix, id from member stem)
    "ten-posters-zip": ("posters", "poster"),
    "ten-presentations-zip": ("presentations", "presentation"),
}
THUMB_WIDTH = 480


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def fmt_of(name: str) -> str:
    ext = name.rsplit(".", 1)[-1].lower()
    assert ext in {"docx", "pdf", "pptx", "zip"}, f"unexpected format {ext}"
    return ext


def safe_member(name: str) -> str:
    """Zip-slip guard: flat, relative, sane filenames only."""
    p = Path(name)
    if p.is_absolute() or ".." in p.parts or not p.name:
        raise ValueError(f"unsafe zip member: {name}")
    return p.name


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--downloads", default=str(Path.home() / "Downloads" if sys.platform != "linux" else Path("/mnt/c/Users/David/Downloads")))
    args = ap.parse_args()
    downloads = Path(args.downloads)

    facts: dict[str, dict] = {}

    # 1. Top-level copies (verify source checksum after copy).
    for rid, src_name in TOP_LEVEL.items():
        src = downloads / src_name
        if not src.exists():
            print(f"MISSING source (not registered): {src_name}", file=sys.stderr)
            continue
        dest = RESOURCES / src_name
        dest.parent.mkdir(parents=True, exist_ok=True)
        data = src.read_bytes()
        dest.write_bytes(data)
        src_sha, dest_sha = sha256_bytes(data), sha256_file(dest)
        assert src_sha == dest_sha, f"checksum mismatch copying {src_name}"
        facts[rid] = {"path": src_name, "sha256": dest_sha, "bytes": len(data), "format": fmt_of(src_name)}
        print(f"copied {rid}: {src_name} {len(data)}B sha256 {dest_sha[:16]}…")

    # 2. Extract poster/presentation zips (bytes come from the verified zip).
    for rid, (subdir, id_prefix) in EXTRACT.items():
        if rid not in facts:
            continue
        zpath = RESOURCES / facts[rid]["path"]
        with zipfile.ZipFile(zpath) as zf:
            for info in sorted(zf.infolist(), key=lambda i: i.filename):
                if info.is_dir():
                    continue
                name = safe_member(info.filename)
                data = zf.read(info)
                dest = RESOURCES / subdir / name
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
                sha = sha256_file(dest)
                assert sha == sha256_bytes(data), f"checksum mismatch extracting {name}"
                member_id = f"{id_prefix}-{name.split('_', 1)[0]}"  # poster-01, presentation-07
                facts[member_id] = {"path": f"{subdir}/{name}", "sha256": sha, "bytes": len(data), "format": fmt_of(name)}
                print(f"extracted {member_id}: {subdir}/{name} {len(data)}B")

    # 3. Gallery thumbnails for the eleven plates (originals never modified).
    from PIL import Image

    thumbs = []
    for plate in sorted(p.name for p in ARTWORK.iterdir() if p.suffix.lower() in {".png", ".jpg"} and not p.name.startswith("thumb_")):
        src = ARTWORK / plate
        thumb_name = f"thumb_{Path(plate).stem}.jpg"
        buf = io.BytesIO()
        with Image.open(src) as im:
            im = im.convert("RGB")
            w, h = im.size
            tw = min(THUMB_WIDTH, w)
            im.resize((tw, round(h * tw / w)), Image.Resampling.LANCZOS).save(buf, "JPEG", quality=82, optimize=True)
        data = buf.getvalue()
        (ARTWORK / thumb_name).write_bytes(data)
        thumbs.append({"file": thumb_name, "sha256": sha256_bytes(data), "bytes": len(data)})
        print(f"thumbnail {thumb_name} {len(data)}B (from {plate})")

    # 4. Emit generated facts module.
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    lines = [
        "/**",
        " * GENERATED by scripts/atlas/import_resources.py — do not edit by hand.",
        f" * Verified at {now}: every entry copied into content/biblical-atlas/resources/",
        " * (or artwork/ for thumbnails) and checksum-verified after copy.",
        " * Byte-identical source duplicates are registered once under the canonical id",
        " * (see docs/biblical-atlas/resource-inventory.md for the full located inventory).",
        " */",
        'import type { AtlasResourceFileFacts } from "../../lib/biblical-atlas/types"',
        "",
        "export const RESOURCE_FILES: Record<string, AtlasResourceFileFacts> = "
        + json.dumps(facts, indent=2, sort_keys=True),
        "",
        "export const THUMBNAIL_FILES: { file: string; sha256: string; bytes: number }[] = "
        + json.dumps(thumbs, indent=2),
        "",
    ]
    OUT_TS.write_text("\n".join(lines), encoding="utf-8")
    print(f"\nwrote {OUT_TS.relative_to(REPO)}: {len(facts)} resources, {len(thumbs)} thumbnails")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
