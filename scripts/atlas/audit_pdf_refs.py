#!/usr/bin/env python3
"""EV-ATLAS-06R §8 — PDF text extraction + Scripture-reference audit.

Supporting evidence ONLY: extracted text never completes visual, contextual
or editorial review (spec §8). Requires pypdf in an isolated venv, e.g.:
    python3 -m venv /tmp/pdfenv && /tmp/pdfenv/bin/pip install pypdf
    /tmp/pdfenv/bin/python scripts/atlas/audit_pdf_refs.py

For each of the 13 PDFs: page count, extractable-text verdict (render-scan
PDFs are flagged honestly), Scripture mentions range-checked against the
committed KJV versification fixture. Writes
docs/biblical-atlas/review-pack/pdf-inspection-evidence.json.
"""

import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
RES = REPO / "content" / "biblical-atlas" / "resources"
OUT = REPO / "docs" / "biblical-atlas" / "review-pack" / "pdf-inspection-evidence.json"

VERS = json.loads((REPO / "content/biblical-atlas/sources/kjv-versification.json").read_text())["verseCounts"]
ALIASES = {"Psalm": "Psalms", "Song of Songs": "Song of Solomon", "Canticles": "Song of Solomon"}
BOOKS = sorted(list(VERS) + list(ALIASES), key=len, reverse=True)
REF_RE = re.compile(r"\b(" + "|".join(re.escape(b) for b in BOOKS) + r")\s+(\d+)(?::(\d+)(?:\s*[–-]\s*(\d+))?)?")


def check(book: str, chapter: int, v1, v2):
    book = ALIASES.get(book, book)
    counts = VERS.get(book)
    if not counts:
        return f"unknown book {book}"
    if not 1 <= chapter <= len(counts):
        return f"{book} chapter {chapter} out of range (1-{len(counts)})"
    verses = counts[chapter - 1]
    if v1 is not None and not 1 <= v1 <= verses:
        return f"{book} {chapter}:{v1} out of range (max {verses})"
    if v2 is not None and not v1 <= v2 <= verses:
        return f"{book} {chapter}:{v1}-{v2} invalid range (max {verses})"
    return None


def main() -> int:
    from pypdf import PdfReader

    results = []
    invalid_total = 0
    for pdf in sorted(RES.rglob("*.pdf")):
        reader = PdfReader(str(pdf))
        text = "\n".join((page.extract_text() or "") for page in reader.pages)
        chars = len(text.strip())
        mentions = []
        for m in REF_RE.finditer(text):
            problem = check(
                m.group(1), int(m.group(2)),
                int(m.group(3)) if m.group(3) else None,
                int(m.group(4)) if m.group(4) else None,
            )
            mentions.append({"ref": m.group(0), "problem": problem})
        invalid = [x for x in mentions if x["problem"]]
        invalid_total += len(invalid)
        results.append({
            "file": str(pdf.relative_to(RES)),
            "pages": len(reader.pages),
            "extractedChars": chars,
            "textExtractable": chars > 200,
            "scriptureMentions": len(mentions),
            "invalid": invalid,
        })
        flag = "" if chars > 200 else "  ⚠ low/no extractable text (render-scan) — manual inspection REQUIRED"
        print(f"{results[-1]['file']}: {len(reader.pages)}p, {chars} chars, {len(mentions)} refs, {len(invalid)} invalid{flag}")

    OUT.write_text(json.dumps({
        "note": "Extracted-text evidence only — visual/contextual/editorial review remains human (EV-ATLAS-06R §8).",
        "tool": "pypdf (isolated venv), KJV versification fixture",
        "results": results,
    }, indent=1))
    print(f"\ntotal invalid: {invalid_total}; evidence → {OUT.relative_to(REPO)}")
    return 1 if invalid_total else 0


if __name__ == "__main__":
    sys.exit(main())
