#!/usr/bin/env python3
"""Debug/verify quoted-verse audit: show matches + probe known-quoted passages.

Usage: python check_quoted_verses.py <evidence.json> <repo-root>
"""
import json
import re
import sys
import zipfile
from pathlib import Path

ev, repo = Path(sys.argv[1]), Path(sys.argv[2])
d = json.loads(ev.read_text())
print("== per-doc results ==")
for r in d["results"]:
    print(f"{r['file']}: mentions={r['mentions']} distinct={r['distinctVerses']} "
          f"full={r['quotedFullVerses']} sub={r['quotedSubstantialVerses']} extractable={r['textExtractable']}")
    if r["quotedVerseList"]:
        print("   quoted:", r["quotedVerseList"][:10])

# probe: does ANY doc contain famous KJV openings? (independent of the audit logic)
probes = [
    "in the beginning god created the heaven and the earth",
    "for god so loved the world",
    "the lord is my shepherd",
    "in the beginning was the word",
    "for all have sinned and come short of the glory of god",
]
res = repo / "content" / "biblical-atlas" / "resources"


def norm(s):
    return " ".join(re.sub(r"[^a-z0-9 ]+", " ", s.lower()).split())


print("== raw-text probes ==")
texts = {}
for f in sorted(res.rglob("*.docx")):
    with zipfile.ZipFile(f) as z:
        texts[f.name] = norm(re.sub(r"<[^>]+>", " ", z.read("word/document.xml").decode("utf8", "ignore")))
for f in sorted(res.rglob("*.pptx")):
    out = []
    with zipfile.ZipFile(f) as z:
        for n in sorted(z.namelist()):
            if re.match(r"ppt/(slides/slide|notesSlides/notesSlide)\d+\.xml$", n):
                out.append(" ".join(re.findall(r"<a:t>([^<]*)</a:t>", z.read(n).decode("utf8", "ignore"))))
    texts[f.name] = norm(" ".join(out))
from pypdf import PdfReader
for f in sorted(res.rglob("*.pdf")):
    t = " ".join((p.extract_text() or "") for p in PdfReader(str(f)).pages)
    texts[f.name] = norm(t)

for p in probes:
    hits = [name for name, t in texts.items() if p in t]
    print(f"{p[:40]!r} -> {len(hits)} docs: {hits[:4]}")
