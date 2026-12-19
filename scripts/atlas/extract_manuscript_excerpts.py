#!/usr/bin/env python3
"""EV-ATLAS-06R §4 — extract supporting manuscript excerpts per review area.

Searches the authoritative master manuscript text (From_Creation_to_Eternity_
Revised_Master.docx, sha256 aa2a5eda30489a46…) for each theological review
area's keywords and writes short verbatim windows to
docs/biblical-atlas/review-pack/manuscript-excerpts.json — consumed by
build_review_pack.mts. Excerpts are supporting context only; the review pack
presents the ACTUAL implemented text from the code modules.

Usage: python3 scripts/atlas/extract_manuscript_excerpts.py
"""

import hashlib
import json
import re
import zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
DOCX = REPO / "content/biblical-atlas/resources/From_Creation_to_Eternity_Revised_Master.docx"
OUT = REPO / "docs/biblical-atlas/review-pack/manuscript-excerpts.json"
EXPECTED_SHA = "aa2a5eda30489a463d8803bdd743443cc57da75d1b2086f672de0d81ae12c6b2"

AREA_KEYWORDS = {
    "TR-01": ["promised seed"],
    "TR-02": ["genealogy", "generations"],
    "TR-03": ["prepared body", "virgin"],
    "TR-04": ["covenant", "Abrahamic", "Jeremiah 31"],
    "TR-05": ["blood", "sacrifice"],
    "TR-06": ["priesthood", "Melchizedek"],
    "TR-07": ["oath"],
    "TR-08": ["anchor", "veil"],
    "TR-09": ["dwelling", "tabernacle"],
    "TR-10": ["salvation"],
    "TR-11": ["sovereign"],
    "TR-12": ["kingdom", "consummation", "millennium"],
    "TR-13": ["paradise restored", "New Jerusalem", "paradise"],
    "TR-14": ["rod of his strength", "Psalm 110"],
}
WINDOW = 900  # chars around each hit


def main() -> int:
    sha = hashlib.sha256(DOCX.read_bytes()).hexdigest()
    assert sha == EXPECTED_SHA, f"master manuscript checksum mismatch: {sha}"
    with zipfile.ZipFile(DOCX) as z:
        xml = z.read("word/document.xml").decode("utf8", "ignore")
    # Paragraph-preserving text: close tags become newlines, rest stripped.
    xml = xml.replace("</w:p>", "\n")
    text = re.sub(r"<[^>]+>", "", xml)
    text = re.sub(r"[ \t]+", " ", text)

    out = {"source": {"file": DOCX.name, "sha256": sha}, "areas": {}}
    for area, keywords in AREA_KEYWORDS.items():
        excerpts = []
        for kw in keywords:
            hits = list(re.finditer(re.escape(kw), text, re.I))
            # Sample hits evenly across the document — a plain [:4] budget lets
            # front-matter matches starve chapter bodies (TR-04/TR-12 gap, FINAL-002 §2).
            step = max(1, len(hits) // 4)
            for m in hits[::step][:4]:
                start = max(0, m.start() - WINDOW // 3)
                # snap to paragraph boundaries where possible
                start = text.rfind("\n", 0, start) + 1
                end = min(len(text), m.end() + WINDOW)
                nl = text.find("\n", end)
                end = nl if 0 < nl < end + 400 else end
                snippet = text[start:end].strip()
                if len(snippet) > 60 and snippet not in [e["excerpt"] for e in excerpts]:
                    excerpts.append({"keyword": kw, "excerpt": snippet})
            if len(excerpts) >= 3:
                break
        out["areas"][area] = excerpts[:3]

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, indent=1))
    counts = {a: len(e) for a, e in out["areas"].items()}
    print(f"wrote {OUT.relative_to(REPO)}: {counts}")
    missing = [a for a, n in counts.items() if n == 0]
    if missing:
        print(f"WARNING: no manuscript hits for {missing} — pack will say so honestly")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
