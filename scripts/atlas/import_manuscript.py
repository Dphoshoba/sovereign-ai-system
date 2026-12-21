#!/usr/bin/env python3
"""
EV-ATLAS-02 — Master manuscript importer.

Parses From_Creation_to_Eternity_Revised_Master.docx and generates:
  content/biblical-atlas/chapters/<slug>.ts   typed chapter content (one per chapter)
  content/biblical-atlas/front-matter.ts      dedication, editorial note, epilogue, index
  content/biblical-atlas/sources.ts           provenance: checksums, dates, word counts
  content/biblical-atlas/artwork/<file>       extracted plate images (NOT web-exposed;
                                              served only through the authenticated
                                              /api/biblical-atlas/artwork route)

Nothing is invented: every string written comes from the manuscript. Content the
manuscript does not contain (teaching summaries, comparison tables, dated timelines)
is left null/empty and recorded in the import reconciliation report.

Usage: python3 scripts/atlas/import_manuscript.py <path-to-docx>
Re-run after any manuscript revision; then review the git diff.
"""
import datetime
import hashlib
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

NS = {
    "w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}
W, A, R = NS["w"], NS["a"], NS["r"]

REPO = Path(__file__).resolve().parents[2]
OUT = REPO / "content" / "biblical-atlas"

# Canonical registry from EV-ATLAS-01 §4 (order = manuscript chapter numbers).
CANONICAL = [
    ("master-timeline", "The Master Timeline"),
    ("promised-seed", "The Promised Seed"),
    ("covenants-of-god", "The Covenants of God"),
    ("the-blood", "The Blood"),
    ("priesthood", "The Priesthood"),
    ("dwelling-of-god", "The Dwelling of God"),
    ("salvation", "Salvation"),
    ("kingdom-of-god", "The Kingdom of God"),
    ("paradise-restored", "Paradise Lost to Paradise Restored"),
    ("jesus-christ-the-centre", "Jesus Christ — The Centre"),
]

DEFAULT_TRANSLATION = "KJV"


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def parse_paragraphs(zf: zipfile.ZipFile):
    doc = ET.fromstring(zf.read("word/document.xml"))
    rels = ET.fromstring(zf.read("word/_rels/document.xml.rels"))
    relmap = {rel.get("Id"): rel.get("Target") for rel in rels}
    out = []
    for p in doc.iter(f"{{{W}}}p"):
        style = None
        pPr = p.find("w:pPr", NS)
        if pPr is not None:
            ps = pPr.find("w:pStyle", NS)
            if ps is not None:
                style = ps.get(f"{{{W}}}val")
        text = "".join(t.text or "" for t in p.iter(f"{{{W}}}t"))
        images = [
            relmap.get(b.get(f"{{{R}}}embed"), "")
            for b in p.iter(f"{{{A}}}blip")
        ]
        out.append({"style": style, "text": text.strip(), "images": images})
    return out


def split_refs(line: str):
    """'Genesis 3:15; Galatians 3:16' -> [{reference, translation}, ...]"""
    refs = []
    for part in line.split(";"):
        part = part.strip()
        if part:
            refs.append({"reference": part, "translation": DEFAULT_TRANSLATION})
    return refs


def ts_string(value: str) -> str:
    """Render a Python string as a TS double-quoted string literal (JSON rules match)."""
    import json
    return json.dumps(value, ensure_ascii=False)


def ts_block(value, indent: int) -> str:
    import json
    pad = " " * indent
    text = json.dumps(value, ensure_ascii=False, indent=2)
    return ("\n" + pad).join(text.split("\n"))


def classify_artwork(caption: str) -> str:
    low = caption.lower()
    if "unverified" in low or "chromosome" in low or "must not be taught" in low:
        return "corrections-required"
    return "pending-review"


def main(docx_path: Path):
    raw = docx_path.read_bytes()
    doc_sha = sha256(raw)
    zf = zipfile.ZipFile(docx_path)
    paras = parse_paragraphs(zf)

    # --- media inventory -------------------------------------------------
    media = {}
    for name in zf.namelist():
        if name.startswith("word/media/"):
            data = zf.read(name)
            fname = name.split("/")[-1]
            media[fname] = data

    # --- slice manuscript regions ----------------------------------------
    h1_idx = [i for i, p in enumerate(paras) if p["style"] == "Heading1"]
    chapter_spans = {}   # number -> (start, end) paragraph indices
    front_end = None
    epilogue = []
    scripture_index = []
    acceptance_checklist = []
    dedication = []
    editorial_note = []

    for n, i in enumerate(h1_idx):
        end = h1_idx[n + 1] if n + 1 < len(h1_idx) else len(paras)
        heading = paras[i]["text"]
        m = re.match(r"^(\d{2})\s+(.*)$", heading)
        if m:
            chapter_spans[int(m.group(1))] = (i, end, m.group(2))
        elif heading.startswith("Epilogue"):
            epilogue = [p["text"] for p in paras[i + 1:end] if p["text"]]
        elif heading.lower().startswith("scripture study index"):
            body = paras[i + 1:end]
            for p in body:
                if p["style"] == "Heading2":
                    mode = "checklist"
                    continue
                if not p["text"]:
                    continue
                if p["style"] is None and re.match(r"^\d{2}\s", p["text"]):
                    scripture_index.append(p["text"])
            mode = None
            for p in body:
                if p["style"] == "Heading2":
                    mode = "checklist"
                elif mode == "checklist" and p["text"]:
                    acceptance_checklist.append(p["text"])
        elif heading == "Dedication":
            for p in paras[i + 1:end]:
                if p["style"] == "Heading2":
                    break
                if p["text"]:
                    dedication.append(p["text"])
            # editorial note lives under an H2 inside the dedication span
            for j in range(i + 1, end):
                if paras[j]["style"] == "Heading2" and paras[j]["text"].lower().startswith("editorial note"):
                    editorial_note = [q["text"] for q in paras[j + 1:end] if q["text"] and q["style"] is None][:1]
                    break
        else:
            front_end = (i, end)

    # front-matter artwork (first image before chapter 1)
    front_art = []
    first_chapter_start = min(s for s, _, _ in chapter_spans.values())
    for p in paras[:first_chapter_start]:
        for img in p["images"]:
            front_art.append(img.split("/")[-1])
    front_art_caption = ""
    for p in paras[:first_chapter_start]:
        if p["text"].lower().startswith("original timeline artwork"):
            front_art_caption = p["text"]

    # --- per-chapter extraction ------------------------------------------
    chapters = []
    for num, (start, end, ms_title) in sorted(chapter_spans.items()):
        slug, canonical_title = CANONICAL[num - 1]
        body = paras[start + 1:end]
        ch = {
            "num": num, "slug": slug, "title": canonical_title,
            "manuscriptHeading": ms_title,
            "subtitle": None, "foundational": [], "sections": [],
            "discussion": [], "application": [], "resources": [],
            "progressions": [], "plate": None, "words": 0,
        }
        idx = 0
        # subtitle = first plain paragraph
        while idx < len(body) and not body[idx]["text"]:
            idx += 1
        if idx < len(body) and body[idx]["style"] is None:
            ch["subtitle"] = body[idx]["text"]
            idx += 1
        # foundational reading
        if idx < len(body) and body[idx]["text"].startswith("Foundational reading:"):
            ch["foundational"] = split_refs(body[idx]["text"][len("Foundational reading:"):])
            idx += 1

        current_section = None
        in_discussion = False
        in_application = False
        pending_image = None
        for p in body[idx:]:
            text, style = p["text"], p["style"]
            for img in p["images"]:
                pending_image = img.split("/")[-1]
                continue
            if not text:
                continue
            if style == "Heading2":
                in_discussion = text.lower().startswith("chapter-specific discussion")
                in_application = text.lower().startswith("study and application")
                current_section = None
                if not in_discussion and not in_application:
                    current_section = {"heading": text, "body": [], "furtherReading": []}
                    ch["sections"].append(current_section)
                continue
            if pending_image and text.lower().startswith("atlas plate"):
                ch["plate"] = {
                    "file": pending_image,
                    "caption": text,
                    "artworkState": classify_artwork(text),
                }
                pending_image = None
                continue
            pending_image = None
            if in_discussion:
                ch["discussion"].append(text)
            elif in_application:
                if text.startswith("Scripture reading resource:") or text.startswith("Further teaching:"):
                    url = text.split(":", 1)[1].strip()
                    label = text.split(":")[0].strip()
                    ch["resources"].append({"label": label, "href": url})
                else:
                    ch["application"].append(text)
            elif current_section is not None:
                if text.startswith("Further reading:"):
                    current_section["furtherReading"] = split_refs(text[len("Further reading:"):])
                else:
                    current_section["body"].append(text)

        # progressions: paragraphs containing arrows
        for sec in ch["sections"]:
            for para in sec["body"]:
                if "→" in para:
                    sentence = para.split(". ")[0] if ". " in para else para
                    steps = [s.strip() for s in sentence.split("→")]
                    ch["progressions"].append({"title": sec["heading"], "steps": steps})

        ch["words"] = sum(
            len(t.split())
            for t in ([ch["subtitle"]] if ch["subtitle"] else [])
            + [t for s in ch["sections"] for t in [s["heading"]] + s["body"]]
            + ch["discussion"] + ch["application"]
        )
        chapters.append(ch)

    # --- write artwork (non-public) ---------------------------------------
    art_dir = OUT / "artwork"
    art_dir.mkdir(parents=True, exist_ok=True)
    inventory = []
    for fname, data in sorted(media.items()):
        (art_dir / fname).write_bytes(data)
        inventory.append({"file": fname, "sha256": sha256(data), "bytes": len(data)})

    # --- generate TS content files ----------------------------------------
    (OUT / "chapters").mkdir(parents=True, exist_ok=True)
    generated_note = (
        f"GENERATED by scripts/atlas/import_manuscript.py — do not edit by hand.\n"
        f"Source: {docx_path.name} (sha256 {doc_sha[:16]}…). Re-run the importer\n"
        f"after any manuscript revision and review the diff.\n"
    )
    for ch in chapters:
        plate = ch["plate"]
        illustration = (
            "  illustrations: [\n"
            "    {\n"
            f"      plate: {ts_string('Atlas plate %02d' % ch['num'])},\n"
            f"      src: {ts_string('/api/biblical-atlas/artwork/' + plate['file'])},\n"
            f"      alt: {ts_string(plate['caption'])},\n"
            f"      caption: {ts_string(plate['caption'])},\n"
            f"      artworkState: {ts_string(plate['artworkState'])},\n"
            "    },\n"
            "  ],\n"
            if plate else "  illustrations: [],\n"
        )
        sections_ts = ",\n".join(
            "    {\n"
            f"      heading: {ts_string(s['heading'])},\n"
            f"      body: {ts_string(' '.join(s['body']))},\n"
            f"      furtherReading: {ts_block(s['furtherReading'], 6)},\n"
            "    }"
            for s in ch["sections"]
        )
        content = f'''/**
 * {generated_note} * Chapter {ch['num']:02d} — {ch['title']}
 */
import type {{ AtlasChapterContent }} from "../../../lib/biblical-atlas/types"

const chapter: AtlasChapterContent = {{
  slug: {ts_string(ch['slug'])},
  subtitle: {ts_string(ch['subtitle']) if ch['subtitle'] else "null"},
  teachingSummary: null, // not present as distinct field in the manuscript — see reconciliation report
  foundationalScriptures: {ts_block(ch['foundational'], 2)},
  teachingSections: [
{sections_ts},
  ],
  progressions: {ts_block(ch['progressions'], 2)},
{illustration}  discussionQuestions: {ts_block(ch['discussion'], 2)},
  practicalApplications: {ts_block(ch['application'], 2)},
  externalResources: {ts_block([{"title": r["label"], "href": r["href"]} for r in ch["resources"]], 2)},
}}

export default chapter
'''
        (OUT / "chapters" / f"{ch['slug']}.ts").write_text(content, encoding="utf8")

    # front matter
    fm = {
        "titleLine": paras[0]["text"],
        "subtitleLine": paras[1]["text"] if len(paras) > 1 else "",
        "seriesLine": paras[2]["text"] if len(paras) > 2 else "",
        "dedication": dedication,
        "editorialNote": editorial_note[0] if editorial_note else "",
        "frontArtwork": [
            {
                "file": f,
                "caption": front_art_caption,
                "artworkState": classify_artwork(front_art_caption),
            } for f in front_art
        ],
        "epilogue": epilogue,
        "scriptureIndex": scripture_index,
        "acceptanceChecklist": acceptance_checklist,
    }
    (OUT / "front-matter.ts").write_text(
        f'''/**
 * {generated_note} * Front matter, epilogue and back matter of the master manuscript.
 */
import type {{ AtlasFrontMatter }} from "../../lib/biblical-atlas/types"

const frontMatter: AtlasFrontMatter = {ts_block(fm, 0)}

export default frontMatter
''',
        encoding="utf8",
    )

    # sources / provenance
    extracted_at = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    supporting = []
    for p in sorted(docx_path.parent.glob("From_Creation_to_Eternity_*")):
        if p.name != docx_path.name:
            supporting.append({"file": p.name, "sha256": sha256(p.read_bytes()), "bytes": p.stat().st_size})
    sources = {
        "primary": {"file": docx_path.name, "sha256": doc_sha, "bytes": len(raw), "extractedAt": extracted_at},
        "chapterWordCounts": {ch["slug"]: ch["words"] for ch in chapters},
        "artwork": inventory,
        "supportingSourcesPresent": supporting,
    }
    (OUT / "sources.ts").write_text(
        f'''/**
 * {generated_note} * Source provenance for the master manuscript import (EV-ATLAS-02 §3).
 */
import type {{ AtlasSources }} from "../../lib/biblical-atlas/types"

const sources: AtlasSources = {ts_block(sources, 0)}

export default sources
''',
        encoding="utf8",
    )

    print(f"imported {len(chapters)} chapters; artwork {len(inventory)} files")
    for ch in chapters:
        print(
            f"  {ch['num']:02d} {ch['slug']:<26} words={ch['words']:<5} sections={len(ch['sections'])} "
            f"disc={len(ch['discussion'])} prog={len(ch['progressions'])} plate={'Y' if ch['plate'] else 'N'}"
            + (f" heading-mismatch: '{ch['manuscriptHeading']}'" if ch['manuscriptHeading'] != ch['title'] else "")
        )


if __name__ == "__main__":
    main(Path(sys.argv[1]))
