#!/usr/bin/env python3
"""EV-ATLAS-06 V1/V3 — audit Scripture references inside resource binaries.

Extracts text from the registered .docx/.pptx resources (stdlib zip+XML) and
range-checks every book-qualified Scripture mention against the committed KJV
versification fixture (content/biblical-atlas/sources/kjv-versification.json).
PDFs have no stdlib text path — listed for manual inspection, never skipped
silently. Re-runnable; exit 1 on any invalid reference.

Usage: python3 scripts/atlas/audit_resource_refs.py
"""

import json
import re
import sys
import zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
RES = REPO / "content" / "biblical-atlas" / "resources"
VERS = json.loads((REPO / "content" / "biblical-atlas" / "sources" / "kjv-versification.json").read_text())["verseCounts"]

ALIASES = {"Psalm": "Psalms", "Song of Songs": "Song of Solomon", "Canticles": "Song of Solomon"}
BOOKS = sorted(list(VERS) + list(ALIASES), key=len, reverse=True)
REF_RE = re.compile(r"\b(" + "|".join(re.escape(b) for b in BOOKS) + r")\s+(\d+)(?::(\d+)(?:\s*[–-]\s*(\d+))?)?")

def docx_text(path: Path) -> str:
    with zipfile.ZipFile(path) as z:
        return re.sub(r"<[^>]+>", " ", z.read("word/document.xml").decode("utf8", "ignore"))

def pptx_text(path: Path) -> str:
    out = []
    with zipfile.ZipFile(path) as z:
        for n in sorted(z.namelist()):
            if re.match(r"ppt/(slides/slide|notesSlides/notesSlide)\d+\.xml$", n):
                out.append(" ".join(re.findall(r"<a:t>([^<]*)</a:t>", z.read(n).decode("utf8", "ignore"))))
    return " ".join(out)

def check(book: str, chapter: int, v1, v2) -> str | None:
    book = ALIASES.get(book, book)
    counts = VERS.get(book)
    if not counts:
        return f"unknown book {book}"
    if not 1 <= chapter <= len(counts):
        return f"{book} chapter {chapter} out of range (1-{len(counts)})"
    verses = counts[chapter - 1]
    if v1 is not None:
        if not 1 <= v1 <= verses:
            return f"{book} {chapter}:{v1} out of range (max verse {verses})"
        if v2 is not None and not v1 <= v2 <= verses:
            return f"{book} {chapter}:{v1}-{v2} invalid range (max verse {verses})"
    return None

def main() -> int:
    files = sorted(RES.rglob("*.docx")) + sorted(RES.rglob("*.pptx"))
    pdfs = sorted(RES.rglob("*.pdf"))
    findings, total = [], 0
    for f in files:
        text = docx_text(f) if f.suffix == ".docx" else pptx_text(f)
        text = text.replace("&amp;", "&")
        for m in REF_RE.finditer(text):
            total += 1
            book, ch, v1, v2 = m.group(1), int(m.group(2)), m.group(3), m.group(4)
            problem = check(book, ch, int(v1) if v1 else None, int(v2) if v2 else None)
            if problem:
                findings.append(f"{f.relative_to(RES)}: '{m.group(0)}' — {problem}")
    print(f"audited {len(files)} docx/pptx files, {total} Scripture mentions")
    print(f"PDFs (manual text inspection — no stdlib extractor): {len(pdfs)}")
    for p in pdfs:
        print(f"  manual: {p.relative_to(RES)}")
    if findings:
        print(f"\nINVALID REFERENCES ({len(findings)}):")
        for f in findings:
            print(" ", f)
        return 1
    print("\nall extracted references valid in KJV versification")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
