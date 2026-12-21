#!/usr/bin/env python3
"""EV-ATLAS-FINAL-001 M09 §6 — distinguish Scripture-reference MENTIONS from
actually QUOTED VERSES, per publication (Cambridge UP permission facts).

Reuses audit_resource_refs.py extraction (stdlib zip+XML for DOCX/PPTX) and
audit_pdf_refs.py (pypdf, isolated venv) for the 13 PDFs. KJV verse text is
fetched from getbible.net (User-Agent header required; plain urllib 403s) and
cached under /tmp/kjv-cache/.

Metrics per document:
  mentions           reference occurrences (same REF_RE as the V1/V3 audit)
  distinctVerses     distinct (book, chapter, verse) triples cited (ranges expanded)
  quotedFull         distinct verses whose ENTIRE normalized KJV text appears in
                     the normalized document text
  quotedSubstantial  distinct verses with >=12 consecutive KJV words present
                     (phrase quotations; 12-word window limits common-phrase
                     false positives — heuristic, declared in the evidence)

Writes docs/biblical-atlas/review-pack/quoted-verse-evidence.json.
Usage: <resgen-venv-python> scripts/atlas/audit_quoted_verses.py
"""

import json
import re
import sys
import time
import urllib.request
import zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
RES = REPO / "content" / "biblical-atlas" / "resources"
OUT = REPO / "docs" / "biblical-atlas" / "review-pack" / "quoted-verse-evidence.json"
CACHE = Path("/tmp/kjv-cache")
VERS = json.loads((REPO / "content" / "biblical-atlas" / "sources" / "kjv-versification.json").read_text())["verseCounts"]

ALIASES = {"Psalm": "Psalms", "Psalm": "Psalms", "Song of Songs": "Song of Solomon", "Canticles": "Song of Solomon"}
BOOKS = sorted(list(VERS) + list(ALIASES), key=len, reverse=True)
REF_RE = re.compile(r"\b(" + "|".join(re.escape(b) for b in BOOKS) + r")\s+(\d+)(?::(\d+)(?:\s*[–\-]\s*(\d+))?)?")


def normalize(s: str) -> str:
    return re.sub(r"[^a-z0-9 ]+", " ", s.lower()).replace("  ", " ")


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


GETBIBLE_NAMES = {"Song of Solomon": "Song of Songs"}  # fixture name -> getbible name
_FULL: dict | None = None


def kjv_book(book: str) -> dict:
    """book -> {chapter -> {verse -> text}} from the cached complete KJV index."""
    global _FULL
    book = ALIASES.get(book, book)
    f = CACHE / "kjv.json"
    if _FULL is None:
        if not f.exists():
            url = "https://api.getbible.net/v2/kjv.json"
            req = urllib.request.Request(url, headers={"User-Agent": "ev-atlas-audit/1.0"})
            for attempt in range(4):
                try:
                    with urllib.request.urlopen(req, timeout=180) as r:
                        f.write_bytes(r.read())
                    break
                except Exception as e:  # noqa: BLE001
                    if attempt == 3:
                        raise
                    print(f"  retry index: {e}", file=sys.stderr)
                    time.sleep(2 * (attempt + 1))
        data = json.loads(f.read_text())
        books = data["books"] if isinstance(data, dict) and "books" in data else data
        _FULL = {}
        for b in books:
            ch: dict = {}
            for c in b["chapters"]:
                ch[str(c["chapter"])] = {str(v["verse"]): v["text"] for v in c["verses"]}
            _FULL[b["name"]] = ch
    out = _FULL.get(GETBIBLE_NAMES.get(book, book))
    if out is None:
        raise KeyError(f"book not in KJV index: {book}")
    return out


def main() -> int:
    from pypdf import PdfReader

    CACHE.mkdir(exist_ok=True)
    docs: list[tuple[str, str]] = []
    for f in sorted(RES.rglob("*.docx")):
        docs.append((str(f.relative_to(RES)), docx_text(f)))
    for f in sorted(RES.rglob("*.pptx")):
        docs.append((str(f.relative_to(RES)), pptx_text(f)))
    for f in sorted(RES.rglob("*.pdf")):
        reader = PdfReader(str(f))
        text = " ".join((p.extract_text() or "") for p in reader.pages)
        if text.strip():
            docs.append((str(f.relative_to(RES)), text))
        else:
            docs.append((str(f.relative_to(RES)), ""))  # render-scan PDF: mentions from prior audit stay, quote check n/a

    # M09-acceptance §4 extension: regenerated candidate resources + artwork lettering transcriptions.
    cand = REPO / "docs/biblical-atlas/resource-candidates/v0/epilogue"
    if cand.exists():
        for f in sorted(cand.iterdir()):
            if f.suffix == ".docx":
                docs.append((f"candidates/{f.name}", docx_text(f)))
            elif f.suffix == ".pptx":
                docs.append((f"candidates/{f.name}", pptx_text(f)))
            elif f.suffix == ".pdf":
                text = " ".join((p.extract_text() or "") for p in PdfReader(str(f)).pages)
                docs.append((f"candidates/{f.name}", text))
    # FINAL-002 §5: proportions against each ACTUAL final publication — include the
    # regenerated master collection v1 (text-native PDFs; zip excluded, contents covered).
    regen = REPO / "docs/biblical-atlas/regenerated-collection/v1"
    if regen.exists():
        for f in sorted(regen.rglob("*")):
            if not f.is_file():
                continue
            rel = f"regen/{f.relative_to(regen)}"
            if f.suffix == ".docx":
                docs.append((rel, docx_text(f)))
            elif f.suffix == ".pptx":
                docs.append((rel, pptx_text(f)))
            elif f.suffix == ".pdf":
                docs.append((rel, " ".join((p.extract_text() or "") for p in PdfReader(str(f)).pages)))
    lettering = []
    for md in ("artwork-agent-inspection.md", "artwork-inspection.md"):
        p = REPO / "docs/biblical-atlas/review-pack" / md
        if p.exists():
            lettering.append(p.read_text(encoding="utf-8"))
    if lettering:
        docs.append(("artwork-lettering-transcriptions.md", "\n".join(lettering)))

    book_cache: dict = {}
    results = []
    totals = {"mentions": 0, "distinctVerses": 0, "quotedFull": 0, "quotedSubstantial": 0, "quotedPartial": 0}
    all_quoted: set = set()
    for name, raw in docs:
        # ponytail: collapse ALL whitespace runs — verse side is split/join'd, doc side must match exactly
        text = " ".join(normalize(raw.replace("&amp;", "&")).split())
        mentions = 0
        distinct: set = set()
        for m in REF_RE.finditer(raw.replace("&amp;", "&")):
            book = ALIASES.get(m.group(1), m.group(1))
            ch = m.group(2)
            mentions += 1
            if m.group(3) is None:
                continue  # chapter-only mention: no verse quoted
            v1 = int(m.group(3))
            v2 = int(m.group(4)) if m.group(4) else v1
            for v in range(v1, min(v2, v1 + 60) + 1):
                distinct.add((book, ch, str(v)))
        quoted_full: set = set()
        quoted_sub: set = set()
        quoted_part: set = set()
        lb_words: dict = {}  # triple -> lower-bound quoted words (matched window)
        if text.strip() and distinct:
            words_cache = {}
            for triple in sorted(distinct):
                book, ch, v = triple
                if book not in book_cache:
                    book_cache[book] = kjv_book(book)
                vtext = book_cache[book].get(ch, {}).get(v)
                if not vtext:
                    continue
                nv = " ".join(normalize(vtext).split())
                if len(nv) >= 3 and nv in text:
                    quoted_full.add(triple)
                    lb_words[triple] = len(nv.split())
                    continue
                words = words_cache[triple] = nv.split()
                # substantial: >=12 consecutive KJV words; partial: >=6 (declared heuristic tiers)
                hit12 = hit6 = False
                for i in range(len(words) - 5):
                    w6 = " ".join(words[i:i + 6])
                    if not hit6 and w6 in text:
                        hit6 = True
                    if len(words) >= 12 and not hit12:
                        for j in range(len(words) - 11):
                            if " ".join(words[j:j + 12]) in text:
                                hit12 = True
                                break
                    if hit6 and (hit12 or len(words) < 12):
                        break
                if hit12:
                    quoted_sub.add(triple)
                    lb_words[triple] = 12
                elif hit6:
                    quoted_part.add(triple)
                    lb_words[triple] = 6
        quoted = quoted_full | quoted_sub | quoted_part
        doc_words = len(text.split()) if text.strip() else 0
        # §5: quoted-Scripture proportion against THIS work (the CUP 25% metric),
        # not against Bible totals. Upper bound = full KJV verse words per distinct
        # quoted verse; lower bound = actual matched-window words (full verse / 12 / 6).
        quoted_words = 0
        for triple in quoted:
            book, ch, v = triple
            vtext = book_cache.get(ALIASES.get(book, book), {}).get(ch, {}).get(v)
            if vtext:
                quoted_words += len(normalize(vtext).split())
        lb_total = sum(lb_words.values())
        results.append({
            "file": name,
            "mentions": mentions,
            "distinctVerses": len(distinct),
            "quotedFullVerses": len(quoted_full),
            "quotedSubstantialVerses": len(quoted_sub),
            "quotedPartialVerses": len(quoted_part),
            "docWords": doc_words,
            "quotedScriptureWords": quoted_words,
            "quotedProportionPct": round(100.0 * quoted_words / doc_words, 3) if doc_words else None,
            "quotedProportionLowerBoundPct": round(100.0 * lb_total / doc_words, 3) if doc_words else None,
            "quotedVerseList": sorted(f"{b} {c}:{v}" for b, c, v in quoted_full | quoted_sub),
            "partialVerseList": sorted(f"{b} {c}:{v}" for b, c, v in quoted_part),
            "textExtractable": bool(text.strip()),
        })
        totals["mentions"] += mentions
        totals["distinctVerses"] += len(distinct)
        totals["quotedFull"] += len(quoted_full)
        totals["quotedSubstantial"] += len(quoted_sub)
        totals["quotedPartial"] += len(quoted_part)
        all_quoted |= {(b, c, v) for b, c, v in quoted_full | quoted_sub | quoted_part}
        print(f"{name}: {mentions} mentions, {len(distinct)} distinct verses, "
              f"{len(quoted_full)} full, {len(quoted_sub)} substantial, {len(quoted_part)} partial", flush=True)

    OUT.write_text(json.dumps({
        "note": "M09 §6 evidence, extended per M09-prep-acceptance §4: scope now includes regenerated candidate resources (candidates/*) and artwork lettering transcriptions. mentions != quoted verses. Tiers (declared heuristics): quotedFull = entire normalized KJV verse text present; quotedSubstantial = >=12 consecutive KJV words; quotedPartial = 6-11 consecutive KJV words. Render-scan PDFs have no extractable text — quote counts n/a (0), mentions from pdf-inspection-evidence.json stand. PPTX extraction includes speaker notes (notesSlides).",
        "kjvSource": "api.getbible.net v2 KJV (cached /tmp/kjv-cache)",
        "results": results,
        "totals": {**totals, "distinctQuotedVersesAllPublications": len(all_quoted)},
    }, indent=1))
    print("TOTALS:", json.dumps(totals), "distinct quoted across all:", len(all_quoted))
    print("wrote", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
