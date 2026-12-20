#!/usr/bin/env python3
"""Exact Scripture quotation-proportion measurement for the final publications.

Replaces the tiered upper/lower bounds with an EXACT word-level measurement:
greedy longest-run matching of document words against KJV verse word sequences
(minimum run 5 words, runs never cross a verse boundary). exactProportionPct =
quoted words / document words.

Usage: resgen-venv/bin/python scripts/atlas/exact_quotation_measurements.py
Writes docs/biblical-atlas/review-pack/exact-quotation-measurements.json
"""
import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
KJV = Path("/tmp/kjv-cache/kjv.json")  # same cache as audit_quoted_verses.py
V1 = REPO / "docs/biblical-atlas/regenerated-collection/v1"
OUT = REPO / "docs/biblical-atlas/review-pack/exact-quotation-measurements.json"
MIN_RUN = 5
MAX_RUN = 80


def norm(s: str) -> str:
    s = s.lower()
    s = re.sub(r"[^\w\s]", " ", s)
    return " ".join(s.split())


def doc_text(p: Path) -> str:
    if p.suffix == ".docx":
        import docx
        d = docx.Document(str(p))
        parts = [q.text for q in d.paragraphs]
        for t in d.tables:
            for row in t.rows:
                parts += [c.text for c in row.cells]
        return "\n".join(parts)
    if p.suffix == ".pptx":
        from pptx import Presentation
        prs = Presentation(str(p))
        parts = []
        for sl in prs.slides:
            for sh in sl.shapes:
                if sh.has_text_frame:
                    parts.append(sh.text_frame.text)
            if sl.has_notes_slide:
                parts.append(sl.notes_slide.notes_text_frame.text)
        return "\n".join(parts)
    if p.suffix == ".pdf":
        from pypdf import PdfReader
        return "\n".join((pg.extract_text() or "") for pg in PdfReader(str(p)).pages)
    raise ValueError(p.suffix)


def build_index() -> dict:
    """5-gram seed -> candidate (verse ref, position, verse word list); runs are
    extended against the verse text at match time (ponytail: 5-gram seeds keep the
    index ~1M entries instead of every run length)."""
    raw = json.loads(KJV.read_text())
    books = raw["books"] if isinstance(raw, dict) and "books" in raw else raw
    idx: dict = {}
    for b in books:
        for c in b["chapters"]:
            for v in c["verses"]:
                words = norm(v["text"]).split()
                ref = f"{b['name']} {c['chapter']}:{v['verse']}"
                for i in range(len(words) - MIN_RUN + 1):
                    idx.setdefault(tuple(words[i:i + MIN_RUN]), []).append((ref, i, words))
    return idx


def measure(text: str, idx: dict) -> tuple:
    words = norm(text).split()
    quoted = 0
    verses: set = set()
    i = 0
    n = len(words)
    while i < n - MIN_RUN + 1:
        best = 0
        bestv = None
        for ref, pos, vw in idx.get(tuple(words[i:i + MIN_RUN]), ()):
            L = MIN_RUN
            limit = min(MAX_RUN, n - i, len(vw) - pos)
            while L < limit and words[i + L] == vw[pos + L]:
                L += 1
            if L > best:
                best, bestv = L, ref
        if best:
            quoted += best
            verses.add(bestv)
            i += best
        else:
            i += 1
    return quoted, n, sorted(verses)


def main() -> int:
    idx = build_index()
    targets = [
        ("final: master manuscript", V1 / "master-manuscript-revised-v1.docx"),
        ("final: teaching workbook", V1 / "teaching-workbook-revised-v1.docx"),
        ("final: master presentation", V1 / "master-presentation-revised-v1.pptx"),
        ("final: epilogue companion study", V1 / "epilogue-companion-study-v1.docx"),
        ("final: epilogue teaching manuscript", V1 / "epilogue-teaching-manuscript-v1.docx"),
        ("final: epilogue presentation", V1 / "epilogue-presentation-v1.pptx"),
        ("final: epilogue cinematic poster", V1 / "epilogue-cinematic-poster-v1.pdf"),
    ]
    results = []
    for label, p in targets:
        if not p.exists():
            print("MISSING", p)
            continue
        quoted, total, verses = measure(doc_text(p), idx)
        pct = round(100.0 * quoted / total, 3) if total else 0.0
        results.append({"work": label, "file": str(p.relative_to(REPO)), "docWords": total,
                        "exactQuotedWords": quoted, "exactProportionPct": pct,
                        "distinctVersesQuoted": len(verses),
                        "verses": verses})
        print(f"{label}: {quoted}/{total} words = {pct}% ({len(verses)} distinct verses)")
    OUT.write_text(json.dumps({
        "method": "greedy longest-run exact match of document words against KJV verse word "
                  "sequences; minimum run 5 words; runs never cross a verse boundary; "
                  "proportion = exact quoted words / document words",
        "kjvSource": "getbible.net KJV (kjv-cache/kjv.json)",
        "results": results,
    }, indent=1))
    print("wrote", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
