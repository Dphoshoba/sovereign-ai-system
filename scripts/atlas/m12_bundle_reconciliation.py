#!/usr/bin/env python3
"""
M12-02 bundle reconciliation — every proposed product family's file list is
checked against the authoritative MANIFEST.json (existence + exact byte
counts where the catalogue cites them). Files generated at fulfilment/launch
(per-SKU scripture extracts, PDF exports) are declared, never checked against
the manifest. Prints a report and writes docs/biblical-atlas/m12/bundle-reconciliation.json.
Exit 0 = RECONCILED, 1 = MISMATCH.
"""
import json, os, sys
from typing import cast

ROOT = "/mnt/c/Users/David/echoes-visions-nextjs-cta-ev-atlas-01"
MANIFEST = json.load(open(f"{ROOT}/docs/biblical-atlas/regenerated-collection/v1/MANIFEST.json"))
FILES = MANIFEST["files"]

CHAPTERS = [
    ("01", "master-timeline"), ("02", "promised-seed"), ("03", "covenants-of-god"),
    ("04", "the-blood"), ("05", "priesthood"), ("06", "dwelling-of-god"),
    ("07", "salvation"), ("08", "kingdom-of-god"), ("09", "paradise-restored"),
    ("10", "jesus-christ-the-centre"),
]
posters = [f"posters/chapter-{n}-{s}-v1.pdf" for n, s in CHAPTERS]
decks = [f"presentations/chapter-{n}-{s}-v1.pptx" for n, s in CHAPTERS]

FAMILIES = {
    "1-master-manuscript": {"manifest": {"master-manuscript-revised-v1.docx": 8157824,
                                          "master-manuscript-revised-v1.pdf": 7538256}, "generated": []},
    "2-workbook": {"manifest": {"teaching-workbook-revised-v1.docx": 38472,
                                 "teaching-workbook-revised-v1.pdf": 44050}, "generated": []},
    "3-chapter-packs-x10": {"manifest": {f: None for f in posters + decks},
                             "generated": ["per-chapter scripture-index extract (per SKU, checksummed at fulfilment)"]},
    "4-master-deck": {"manifest": {"master-presentation-revised-v1.pptx": 345549},
                       "generated": ["PDF export (generated at launch, checksummed)"]},
    "5-chapter-presentations-x10": {"manifest": {f: None for f in decks}, "generated": []},
    "6-poster-collection": {"manifest": {f: None for f in posters + ["epilogue-cinematic-poster-v1.pdf"]},
                             "generated": []},
    "7-rod-ark-epilogue": {"manifest": {"epilogue-companion-study-v1.docx": 709199,
                                          "epilogue-teaching-manuscript-v1.docx": 40556,
                                          "epilogue-presentation-v1.pptx": 737572,
                                          "epilogue-cinematic-poster-v1.pdf": 693674}, "generated": []},
    "8-complete-bundle": {"manifest": {name: None for name in FILES},  # all 33 incl. the zip container
                           "generated": []},
    "9-institutional": {"manifest": {name: None for name in FILES if name != "master-collection-v1.zip"},
                         "generated": ["master-collection-v1.zip (34,103,550 B) delivered as the licensed container"]},
}

report, ok = {}, True
for family, spec in FAMILIES.items():
    rows = []
    manifest_map = cast(dict, spec["manifest"])
    for name, expected_bytes in sorted(manifest_map.items()):
        entry = FILES.get(name)
        if entry is None:
            rows.append({"file": name, "status": "MISSING-FROM-MANIFEST"})
            ok = False
            continue
        disk = os.path.join(ROOT, "docs/biblical-atlas/regenerated-collection/v1", name)
        disk_bytes = os.path.getsize(disk) if os.path.exists(disk) else None
        status = "OK"
        if disk_bytes != entry["bytes"]:
            status = f"DISK-BYTE-MISMATCH disk={disk_bytes} manifest={entry['bytes']}"
            ok = False
        if expected_bytes is not None and expected_bytes != entry["bytes"]:
            status = f"CATALOGUE-BYTE-MISMATCH catalogue={expected_bytes} manifest={entry['bytes']}"
            ok = False
        rows.append({"file": name, "bytes": entry["bytes"], "status": status})
    report[family] = {"files": len(rows), "rows": rows, "generated": spec["generated"],
                      "reconciled": all(r["status"] == "OK" for r in rows)}

out = {"reconciled": ok, "manifestFileCount": len(FILES),
       "manifestSlides": MANIFEST.get("masterPresentationSlides"),
       "families": {k: {kk: vv for kk, vv in v.items() if kk != "rows"} | {"allOk": v["reconciled"]} for k, v in report.items()},
       "detail": report}
dest = f"{ROOT}/docs/biblical-atlas/m12/bundle-reconciliation.json"
json.dump(out, open(dest, "w"), indent=1)
bad = [(f, r["file"], r["status"]) for f, v in report.items() for r in v["rows"] if r["status"] != "OK"]
print("RECONCILED" if ok else f"MISMATCH x{len(bad)}: {bad[:5]}")
print("families:", {f: v["files"] for f, v in report.items()})
sys.exit(0 if ok else 1)
