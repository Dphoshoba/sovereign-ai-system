#!/usr/bin/env python3
"""Coordinated regeneration of the master teaching collection (EV-ATLAS-FINAL-002 §4).

ONE pass over the verified in-app content dump (scripts/atlas/dump_content.mts)
producing the ten deliverable families as REGENERATED EDITION v1 — new assets;
the imported originals in content/biblical-atlas/resources are never touched.
Every document is watermarked pending authorial acceptance.

Usage: resgen-venv/bin/python scripts/atlas/regenerate_master_collection.py <atlas-content.json> <repo-root>
"""
import fnmatch
import hashlib
import json
import sys
import zipfile
from datetime import date
from pathlib import Path

from docx import Document
from docx.shared import Inches, Pt
from fpdf import FPDF
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.util import Inches as PInches, Pt as PPt

STAMP = ("REGENERATED EDITION v1 — EV-ATLAS-FINAL-002 §4 coordinated pass "
         f"({date.today().isoformat()}) — PENDING AUTHORIAL ACCEPTANCE. "
         "Originals preserved unchanged; corrected artwork editions v2 embedded.")
FD = "/usr/share/fonts/truetype/dejavu/"
BOOK_ORDER = None  # alphabetical book sorting is honest enough for an index; ponytail: canonical order table if ever needed


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def embed_art(p: Path | None) -> Path | None:
    """Downscale-convert big PNG artwork for document embedding (JPEG q88, native size).
    Source PNGs in the inventory are untouched; documents stay readable and the
    collection stays committable. ponytail: q88 JPEG — raise quality if print-grade
    embeds are ever required."""
    if p is None or not p.exists():
        return p
    if p.suffix.lower() != ".png" or p.stat().st_size < 1_000_000:
        return p
    from PIL import Image
    out = Path("/tmp") / (p.stem + "_embed.jpg")
    if not out.exists():
        Image.open(p).convert("RGB").save(out, "JPEG", quality=88)
    return out


def refs_str(refs) -> str:
    out = []
    for r in refs or []:
        out.append(r["reference"] if isinstance(r, dict) else str(r))
    return "; ".join(out)


def artwork_for(chapter_slug: str, plates: list) -> Path | None:
    for p in plates:
        if p.get("chapterSlug") == chapter_slug:
            return Path(p["_file"])
    return None


# ---------------------------------------------------------------- docx
def docx_master(chapters: list, explorers: list, plates: list, out: Path) -> None:
    doc = Document()
    doc.add_heading("From Creation to Eternity — Revised Master Teaching Manuscript", 0)
    doc.add_paragraph("Echoes & Visions Biblical Teaching Atlas · ten canonical chapters + the Rod of His Strength epilogue")
    r = doc.add_paragraph(); r.add_run(STAMP).bold = True; r.runs[0].font.size = Pt(9)
    for ch in chapters:
        doc.add_heading(f"Chapter {ch['sequence']} — {ch['title']}", 1)
        doc.add_paragraph(ch["subtitle"] or "").italic = True
        art = artwork_for(ch["slug"], plates)
        if art and art.exists():
            doc.add_picture(str(art), width=Inches(6.2))
        if ch.get("foundationalScriptures"):
            p = doc.add_paragraph(); p.add_run("Foundational Scriptures (KJV): ").bold = True
            p.add_run(refs_str(ch["foundationalScriptures"]))
        for sec in ch.get("teachingSections") or []:
            doc.add_heading(sec.get("heading", ""), 2)
            doc.add_paragraph(sec.get("body", ""))
            if sec.get("furtherReading"):
                p = doc.add_paragraph(); p.add_run("Scripture: ").bold = True
                p.add_run(refs_str(sec["furtherReading"]) + " (KJV)")
        for prog in ch.get("progressions") or []:
            doc.add_heading(prog.get("title", "Progression"), 2)
            for step in prog.get("steps", prog.get("rows", [])):
                doc.add_paragraph(" → ".join(str(c) for c in step) if isinstance(step, list) else str(step), style="List Number")
        if ch.get("discussionQuestions"):
            doc.add_heading("Group discussion", 2)
            for q in ch["discussionQuestions"]:
                doc.add_paragraph(q, style="List Bullet")
        if ch.get("practicalApplications"):
            doc.add_heading("Practical application", 2)
            for a in ch["practicalApplications"]:
                doc.add_paragraph(a if isinstance(a, str) else json.dumps(a), style="List Bullet")
    ep = next((e for e in explorers if e["id"] == "rod-of-his-strength"), None)
    if ep:
        doc.add_heading("Epilogue — The Rod of His Strength (Psalm 110)", 1)
        doc.add_paragraph(ep.get("introduction") or "")
        art = Path(ep["illustration"]["_file"]) if ep.get("illustration") and ep["illustration"].get("_file") else None
        if art and art.exists():
            doc.add_picture(str(art), width=Inches(6.2))
        for e in ep.get("entries") or []:
            doc.add_heading(e.get("heading", ""), 2)
            doc.add_paragraph(e.get("body", ""))
            if e.get("scriptures"):
                p = doc.add_paragraph(); p.add_run("Scripture: ").bold = True
                p.add_run(refs_str(e["scriptures"]) + " (KJV)")
    doc.save(str(out))


def docx_workbook(chapters: list, out: Path) -> None:
    doc = Document()
    doc.add_heading("Teaching Workbook — From Creation to Eternity", 0)
    r = doc.add_paragraph(); r.add_run(STAMP).bold = True; r.runs[0].font.size = Pt(9)
    for ch in chapters:
        doc.add_heading(f"Chapter {ch['sequence']} — {ch['title']}", 1)
        doc.add_paragraph(f"Study text: {ch['subtitle'] or ''}").italic = True
        if ch.get("foundationalScriptures"):
            p = doc.add_paragraph(); p.add_run("Read in context (KJV): ").bold = True
            p.add_run(refs_str(ch["foundationalScriptures"]))
        doc.add_heading("Discussion", 2)
        for q in ch.get("discussionQuestions") or []:
            doc.add_paragraph(q, style="List Number")
            doc.add_paragraph("")
        doc.add_heading("Application", 2)
        for a in ch.get("practicalApplications") or []:
            doc.add_paragraph(a if isinstance(a, str) else json.dumps(a), style="List Number")
            doc.add_paragraph("")
    doc.save(str(out))


# ---------------------------------------------------------------- pdf (A4, content-model direct)
class Pdf(FPDF):
    def __init__(self, title: str, landscape=False):
        super().__init__(orientation="L" if landscape else "P", format="A4")
        self.add_font("dj", "", FD + "DejaVuSans.ttf")
        self.add_font("dj", "B", FD + "DejaVuSans-Bold.ttf")
        self._title = title

    def header(self):
        self.set_font("dj", "B", 9)
        self.set_text_color(90, 90, 90)
        self.cell(0, 6, self._title, new_x="LMARGIN", new_y="NEXT")
        self.set_font("dj", "", 7)
        self.multi_cell(0, 3.5, STAMP, new_x="LMARGIN", new_y="NEXT")
        self.ln(2)

    def hd(self, txt, size=16):
        self.set_font("dj", "B", size)
        self.set_text_color(11, 25, 48)
        self.multi_cell(0, size * 0.6, txt, new_x="LMARGIN", new_y="NEXT")
        self.set_text_color(0, 0, 0)

    def body(self, txt, size=10):
        self.set_font("dj", "", size)
        self.multi_cell(0, size * 0.52, txt, new_x="LMARGIN", new_y="NEXT")
        self.ln(1.5)

    def ensure(self, need=30):
        if self.get_y() > self.h - need:
            self.add_page()


def pdf_from_docx_model(build, out: Path, title: str) -> None:
    pdf = Pdf(title)
    pdf.add_page()
    build(pdf)
    pdf.output(str(out))


def master_pdf_build(chapters: list, explorers: list, plates: list):
    def build(pdf: Pdf):
        pdf.hd("From Creation to Eternity — Revised Master Teaching Manuscript", 20)
        pdf.body("Echoes & Visions Biblical Teaching Atlas · ten canonical chapters + the Rod of His Strength epilogue.")
        for ch in chapters:
            pdf.add_page()
            pdf.hd(f"Chapter {ch['sequence']} — {ch['title']}")
            pdf.body(ch["subtitle"] or "")
            art = artwork_for(ch["slug"], plates)
            if art and art.exists():
                pdf.ensure(120)
                pdf.image(str(art), x=20, w=170)
                pdf.set_x(pdf.l_margin)
                pdf.ln(4)
            if ch.get("foundationalScriptures"):
                pdf.body("Foundational Scriptures (KJV): " + refs_str(ch["foundationalScriptures"]), 9)
            for sec in ch.get("teachingSections") or []:
                pdf.ensure(60)
                pdf.hd(sec.get("heading", ""), 13)
                pdf.body(sec.get("body", ""))
                if sec.get("furtherReading"):
                    pdf.body("Scripture: " + refs_str(sec["furtherReading"]) + " (KJV)", 9)
        ep = next((e for e in explorers if e["id"] == "rod-of-his-strength"), None)
        if ep:
            pdf.add_page()
            pdf.hd("Epilogue — The Rod of His Strength (Psalm 110)")
            pdf.body(ep.get("introduction") or "")
            for e in ep.get("entries") or []:
                pdf.ensure(60)
                pdf.hd(e.get("heading", ""), 13)
                pdf.body(e.get("body", ""))
    return build


def workbook_pdf_build(chapters: list):
    def build(pdf: Pdf):
        pdf.hd("Teaching Workbook — From Creation to Eternity", 20)
        for ch in chapters:
            pdf.add_page()
            pdf.hd(f"Chapter {ch['sequence']} — {ch['title']}")
            if ch.get("foundationalScriptures"):
                pdf.body("Read in context (KJV): " + refs_str(ch["foundationalScriptures"]), 9)
            pdf.hd("Discussion", 13)
            for q in ch.get("discussionQuestions") or []:
                pdf.ensure(30)
                pdf.body("• " + q)
                pdf.ln(4)
            pdf.hd("Application", 13)
            for a in ch.get("practicalApplications") or []:
                pdf.ensure(30)
                pdf.body("• " + (a if isinstance(a, str) else json.dumps(a)))
                pdf.ln(4)
    return build


def poster_pdf(ch: dict, art: Path | None, out: Path) -> None:
    pdf = FPDF(format="A3")
    pdf.add_font("dj", "", FD + "DejaVuSans.ttf")
    pdf.add_font("dj", "B", FD + "DejaVuSans-Bold.ttf")
    pdf.add_page()
    pdf.set_fill_color(11, 25, 48)
    pdf.rect(0, 0, 297, 420, "F")
    pdf.set_text_color(212, 175, 55)
    pdf.set_font("dj", "B", 30)
    pdf.set_y(16)
    pdf.multi_cell(0, 14, ch["title"].upper(), align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("dj", "", 14)
    pdf.set_text_color(255, 248, 231)
    pdf.multi_cell(0, 8, ch["subtitle"] or "", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)
    if art and art.exists():
        pdf.image(str(art), x=45, w=207)
        pdf.set_x(pdf.l_margin)
    pdf.ln(3)
    pdf.set_font("dj", "B", 13)
    pdf.set_text_color(212, 175, 55)
    pdf.multi_cell(0, 8, "FOUNDATIONAL SCRIPTURES (KJV)", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("dj", "", 11)
    pdf.set_text_color(255, 248, 231)
    pdf.multi_cell(0, 6.5, refs_str(ch.get("foundationalScriptures")), align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)
    pdf.set_font("dj", "B", 12)
    pdf.set_text_color(212, 175, 55)
    pdf.multi_cell(0, 7, "TEACHING SECTIONS", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("dj", "", 10.5)
    pdf.set_text_color(255, 248, 231)
    for sec in ch.get("teachingSections") or []:
        pdf.multi_cell(0, 6, "• " + sec.get("heading", ""), align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)
    pdf.set_font("dj", "", 7.5)
    pdf.set_text_color(200, 200, 200)
    pdf.multi_cell(0, 4, STAMP, align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.output(str(out))


# ---------------------------------------------------------------- pptx
def deck(ch: dict, art: Path | None, out: Path, epilogue=False) -> int:
    prs = Presentation()
    prs.slide_width = PInches(13.333)
    prs.slide_height = PInches(7.5)
    blank = prs.slide_layouts[6]

    def slide(title, body, notes=""):
        sl = prs.slides.add_slide(blank)
        tb = sl.shapes.add_textbox(PInches(0.6), PInches(0.4), PInches(12.1), PInches(1.2))
        tf = tb.text_frame; tf.word_wrap = True
        tf.text = title
        tf.paragraphs[0].font.size = PPt(30); tf.paragraphs[0].font.bold = True
        if body:
            bb = sl.shapes.add_textbox(PInches(0.6), PInches(1.8), PInches(12.1), PInches(4.6))
            bf = bb.text_frame; bf.word_wrap = True
            bf.text = body
            for p in bf.paragraphs:
                p.font.size = PPt(16)
        if notes:
            sl.notes_slide.notes_text_frame.text = notes
        return sl

    slide(f"{ch['title']}" + (" — Epilogue" if epilogue else f" (Chapter {ch.get('sequence', '')})"),
          (ch.get("subtitle") or "") + "\n\n" + STAMP,
          "Title slide. " + (ch.get("subtitle") or ""))
    if art and art.exists():
        sl = prs.slides.add_slide(blank)
        sl.shapes.add_picture(str(art), PInches(1.2), PInches(0.9), width=PInches(10.9))
        sl.notes_slide.notes_text_frame.text = ch.get("caption") or "Teaching artwork."
    if ch.get("foundationalScriptures"):
        slide("Foundational Scriptures (KJV)", refs_str(ch["foundationalScriptures"]),
              "Read each passage in context before teaching.")
    for sec in ch.get("teachingSections") or []:
        slide(sec.get("heading", ""), sec.get("body", ""),
              (sec.get("body") or "") + ("\nScripture: " + refs_str(sec.get("furtherReading")) if sec.get("furtherReading") else ""))
    for e in ch.get("entries") or []:
        slide(e.get("heading", ""), e.get("body", ""),
              (e.get("body") or "") + ("\nScripture: " + refs_str(e.get("scriptures")) if e.get("scriptures") else ""))
    if ch.get("discussionQuestions"):
        slide("Group discussion", "\n".join("• " + q for q in ch["discussionQuestions"]),
              "Allow the group to answer from the passages read.")
    if ch.get("practicalApplications"):
        slide("Practical application", "\n".join("• " + (a if isinstance(a, str) else json.dumps(a)) for a in ch["practicalApplications"]),
              "Close in prayer.")
    prs.save(str(out))
    return sum(1 for _ in prs.slides)


def main() -> int:
    dump_path, repo = Path(sys.argv[1]), Path(sys.argv[2])
    # Optional third arg: comma-separated globs of collection-relative paths to
    # rebuild (authorial reconciliation §7: affected resources only). Absent =
    # full coordinated pass. The zip + MANIFEST are always refreshed.
    only = [g.strip() for g in sys.argv[3].split(",")] if len(sys.argv) > 3 else None

    def want(*names: str) -> bool:
        return only is None or any(fnmatch.fnmatch(n, g) for n in names for g in only)

    data = json.loads(dump_path.read_text())
    chapters, explorers, plates = data["chapters"], data["explorers"], data["plates"]
    art_root = repo / "content/biblical-atlas/artwork"
    for p in plates:
        p["_file"] = str(embed_art(art_root / p["file"]))
    for e in explorers:
        if e.get("illustration"):
            e["illustration"]["_file"] = str(embed_art(art_root / Path(e["illustration"]["src"]).name))
    out = repo / "docs/biblical-atlas/regenerated-collection/v1"
    (out / "posters").mkdir(parents=True, exist_ok=True)
    (out / "presentations").mkdir(parents=True, exist_ok=True)
    manifest: dict = {"generated": date.today().isoformat(), "stamp": STAMP, "files": {}}
    if only is not None and (out / "MANIFEST.json").exists():
        manifest = json.loads((out / "MANIFEST.json").read_text())  # partial pass: keep unaffected entries

    def record(p: Path):
        manifest["files"][str(p.relative_to(out))] = {"sha256": sha256(p), "bytes": p.stat().st_size}

    # 1 master manuscript
    if want("master-manuscript-revised-v1.docx", "master-manuscript-revised-v1.pdf"):
        docx_master(chapters, explorers, plates, out / "master-manuscript-revised-v1.docx")
        pdf_from_docx_model(master_pdf_build(chapters, explorers, plates), out / "master-manuscript-revised-v1.pdf",
                            "Master manuscript (regenerated v1)")
    # 2 workbook
    if want("teaching-workbook-revised-v1.docx", "teaching-workbook-revised-v1.pdf"):
        docx_workbook(chapters, out / "teaching-workbook-revised-v1.docx")
        pdf_from_docx_model(workbook_pdf_build(chapters), out / "teaching-workbook-revised-v1.pdf",
                            "Teaching workbook (regenerated v1)")
    # 3+4 posters and chapter decks
    for ch in chapters:
        slug = ch["slug"]
        poster_rel = f"posters/chapter-{ch['sequence']:02d}-{slug}-v1.pdf"
        deck_rel = f"presentations/chapter-{ch['sequence']:02d}-{slug}-v1.pptx"
        if want(poster_rel):
            poster_pdf(ch, artwork_for(slug, plates), out / poster_rel)
        if want(deck_rel):
            deck(ch, artwork_for(slug, plates), out / deck_rel)
    # 5 master presentation with speaker notes — full visual fidelity to the approved
    # 108-slide original (design extracted 2026-12-20: navy 101F35 chapter-title slides
    # with gold F4CB75 top band; cream FFF9EB content slides with teal 006D72 band;
    # eyebrow "ECHOES & VISIONS / FROM CREATION TO ETERNITY / NN"; Aptos 40/26/13/12pt;
    # footer + page number) AND the authorial reconciliation restorations: per-chapter
    # foundational reading + opening note, "Discuss and respond", "Take the teaching
    # into life". No filler slides.
    FOOTER = "David George  •  Editorial teaching edition  •  echoesandvisions.com"
    EYEBROW = "ECHOES & VISIONS  /  FROM CREATION TO ETERNITY  /  "
    if want("master-presentation-revised-v1.pptx"):
        prs = Presentation()
        prs.slide_width = PInches(13.333); prs.slide_height = PInches(7.5)
        blank = prs.slide_layouts[6]
        total_slides = 0
        NAVY, CREAM, GOLD, TEAL, INK = (RGBColor(*c) for c in
                                        ((0x10, 0x1F, 0x35), (0xFF, 0xF9, 0xEB), (0xF4, 0xCB, 0x75),
                                         (0x00, 0x6D, 0x72), (0x17, 0x2C, 0x43)))

        def mslide(eyebrow: str, title: str, body: str, notes: str, dark: bool = False):
            nonlocal total_slides
            total_slides += 1
            sl = prs.slides.add_slide(blank)
            bgf = sl.background.fill
            bgf.solid(); bgf.fore_color.rgb = NAVY if dark else CREAM
            band = sl.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, PInches(0.12))
            band.fill.solid(); band.fill.fore_color.rgb = GOLD if dark else TEAL
            band.line.fill.background()
            title_ink = CREAM if dark else NAVY
            body_ink = CREAM if dark else INK

            def tb(x, y, w, h, text, size, color, bold=False):
                box = sl.shapes.add_textbox(PInches(x), PInches(y), PInches(w), PInches(h))
                tf = box.text_frame
                tf.word_wrap = True
                tf.text = text
                for p in tf.paragraphs:
                    for r in p.runs:
                        r.font.name = "Aptos"; r.font.size = PPt(size)
                        r.font.color.rgb = color; r.font.bold = bold
            tb(0.65, 0.35, 12.0, 0.40, eyebrow, 13, body_ink, True)
            tb(0.65, 1.00, 12.0, 1.25, title, 40 if dark else 26, title_ink, True)
            if body:
                tb(0.70, 2.50, 11.90, 4.10, body, 13, body_ink)
            tb(0.65, 7.05, 11.0, 0.30, FOOTER + "  •  REGENERATED EDITION v1", 12, body_ink)
            tb(12.00, 7.05, 0.70, 0.30, str(total_slides), 12, body_ink)
            sl.notes_slide.notes_text_frame.text = notes

        # Reconciliation vs the approved original (compare_decks.py): per-chapter title
        # slide carries subtitle + foundational reading + the original opening note;
        # discussion questions and the life charge are restored verbatim.
        LIFE_BODY = ("Read the passages in context.\nIdentify how this theme reveals Christ.\n"
                     "Choose one response of faith, worship or obedience.\nSoli Deo Gloria.")
        LIFE_NOTES = ("Invite personal reflection and prayer. Use the companion workbook for written "
                      "responses. Scripture resource: https://www.biblegateway.com/. "
                      "Further teaching: https://www.echoesandvisions.com/")
        for ch in chapters:
            reading = refs_str(ch.get("foundationalScriptures"))
            eyebrow = EYEBROW + f"{ch['sequence']:02d}"
            mslide(eyebrow, ch["title"],
                   (ch.get("subtitle") or "") + (f"\nFoundational reading: {reading}" if reading else ""),
                   "Opening: read the foundational passages aloud. Introduce the theme and invite "
                   "learners to follow the biblical progression. Allow 5 minutes.", dark=True)
            for sec in ch.get("teachingSections") or []:
                mslide(eyebrow, sec.get("heading", ""), sec.get("body", ""),
                       (sec.get("body") or "") + ("\nScripture: " + refs_str(sec.get("furtherReading")) if sec.get("furtherReading") else ""))
            if ch.get("discussionQuestions"):
                mslide(eyebrow, "Discuss and respond",
                       "\n".join(f"{i}. {q}" for i, q in enumerate(ch["discussionQuestions"], 1)),
                       "Allow 8–10 minutes. Invite participants to support answers from the passages. "
                       "Close with prayer and one practical commitment.")
            mslide(eyebrow, "Take the teaching into life", LIFE_BODY, LIFE_NOTES)
        ep = next((e for e in explorers if e["id"] == "rod-of-his-strength"), None)
        if ep:
            epb = EYEBROW + "EPILOGUE"
            mslide(epb, "The Rod of His Strength — Epilogue", ep.get("introduction") or "",
                   "Psalm 110 epilogue: Christ enthroned, the Spirit's ministry, the willing people.",
                   dark=True)
            for e in ep.get("entries") or []:
                mslide(epb, e.get("heading", ""), e.get("body", ""),
                       (e.get("body") or "") + ("\nScripture: " + refs_str(e.get("scriptures")) if e.get("scriptures") else ""))
        prs.save(str(out / "master-presentation-revised-v1.pptx"))
        manifest["masterPresentationSlides"] = total_slides
    # 6 digital atlas verification note
    if want("digital-atlas-verification.md"):
        (out / "digital-atlas-verification.md").write_text(
            "# Digital teaching atlas — regenerated collection v1\n\n"
            "The complete digital teaching atlas IS the Next.js platform itself (ten canonical chapters, "
            "explorers, epilogue, gallery with corrected editions v2). It is not re-exported as a file: "
            "verification = production build + authenticated/anonymous probes + atlas test suite "
            "(see master-completion-tracker.md and the M09 completion report). " + STAMP + "\n")
    # 7+8 epilogue companion study / teaching manuscript / poster / deck
    ep = next((e for e in explorers if e["id"] == "rod-of-his-strength"), None)
    if ep and want("epilogue-companion-study-v1.docx", "epilogue-teaching-manuscript-v1.docx",
                   "epilogue-cinematic-poster-v1.pdf", "epilogue-presentation-v1.pptx"):
        ep_art = Path(ep["illustration"]["_file"]) if ep.get("illustration") else None
        study = {"title": "The Rod of His Strength — Companion Study", "introduction": ep.get("introduction"),
                 "entries": ep.get("entries"), "comparisonTables": ep.get("comparisonTables")}
        doc = Document()
        doc.add_heading(study["title"], 0)
        r = doc.add_paragraph(); r.add_run(STAMP).bold = True; r.runs[0].font.size = Pt(9)
        doc.add_paragraph(study["introduction"] or "")
        if ep_art and ep_art.exists():
            doc.add_picture(str(ep_art), width=Inches(6.2))
        for e in study["entries"] or []:
            doc.add_heading(e.get("heading", ""), 1)
            doc.add_paragraph(e.get("body", ""))
            if e.get("scriptures"):
                p = doc.add_paragraph(); p.add_run("Scripture: ").bold = True
                p.add_run(refs_str(e["scriptures"]) + " (KJV)")
        doc.save(str(out / "epilogue-companion-study-v1.docx"))
        man = Document()
        man.add_heading("The Rod of His Strength — Teaching Manuscript", 0)
        r = man.add_paragraph(); r.add_run(STAMP).bold = True; r.runs[0].font.size = Pt(9)
        man.add_paragraph(study["introduction"] or "")
        for t in study["comparisonTables"] or []:
            man.add_heading(t.get("title", ""), 1)
            rows = t.get("rows", [])
            if rows:
                tbl = man.add_table(rows=len(rows), cols=len(rows[0]))
                tbl.style = "Light Grid Accent 1"
                for i, row in enumerate(rows):
                    for j, cell in enumerate(row):
                        tbl.cell(i, j).text = str(cell)
        for e in study["entries"] or []:
            man.add_heading(e.get("heading", ""), 1)
            man.add_paragraph(e.get("body", ""))
        man.save(str(out / "epilogue-teaching-manuscript-v1.docx"))
        poster_pdf({"title": "The Rod of His Strength", "subtitle": "Psalm 110 — Christ enthroned, the Spirit's ministry, the willing people",
                    "foundationalScriptures": [{"reference": "Psalm 110:1-7"}, {"reference": "Hebrews 6:17-20"}],
                    "teachingSections": [{"heading": e.get("heading", "")} for e in study["entries"] or []]},
                   ep_art, out / "epilogue-cinematic-poster-v1.pdf")
        deck({"title": "The Rod of His Strength", "subtitle": "Psalm 110 epilogue", "entries": study["entries"],
              "discussionQuestions": [], "practicalApplications": []}, ep_art,
             out / "epilogue-presentation-v1.pptx", epilogue=True)
    # 9 integrated scripture index
    index = {}
    def add_ref(ref, where):
        key = ref if isinstance(ref, str) else ref.get("reference", "")
        if not key:
            return
        index.setdefault(key, []).append(where)
    for ch in chapters:
        for r in ch.get("foundationalScriptures") or []:
            add_ref(r, f"chapter {ch['sequence']} {ch['slug']} (foundational)")
        for sec in ch.get("teachingSections") or []:
            for r in sec.get("furtherReading") or []:
                add_ref(r, f"chapter {ch['sequence']} § {sec.get('heading', '')}")
    for e in explorers:
        for en in e.get("entries") or []:
            for r in en.get("scriptures") or []:
                add_ref(r, f"explorer {e['id']} § {en.get('heading', '')}")
    def sort_key(ref):
        parts = ref.replace("–", "-").split(" ")
        return (parts[0].lower(), ref)
    if want("scripture-index-v1.md", "scripture-index-v1.json"):
        idx_md = ["# Integrated Scripture index (regenerated v1)", "", STAMP, "",
                  f"Distinct references: {len(index)}", ""]
        for ref in sorted(index, key=sort_key):
            idx_md.append(f"- **{ref}** — " + "; ".join(index[ref]))
        (out / "scripture-index-v1.md").write_text("\n".join(idx_md) + "\n")
        (out / "scripture-index-v1.json").write_text(json.dumps(
            {k: index[k] for k in sorted(index, key=sort_key)}, indent=1))
        manifest["distinctScriptureReferences"] = len(index)
    # record everything then zip
    for p in sorted(out.rglob("*")):
        if p.is_file() and p.suffix != ".zip" and p.name != "MANIFEST.json":
            record(p)
    (out / "MANIFEST.json").write_text(json.dumps(manifest, indent=1))
    with zipfile.ZipFile(out / "master-collection-v1.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(out.rglob("*")):
            if p.is_file() and p.name not in ("master-collection-v1.zip",):
                z.write(p, p.relative_to(out))
    # Manifest is authoritative outside the zip (the zip carries its pre-zip snapshot);
    # record the zip itself last so family 10 is verifiable from MANIFEST.json.
    # (MANIFEST.json cannot self-hash — it is the checksum root, not an entry.)
    record(out / "master-collection-v1.zip")
    (out / "MANIFEST.json").write_text(json.dumps(manifest, indent=1))
    print(f"regenerated collection v1: {len(manifest['files'])} files, "
          f"{manifest.get('masterPresentationSlides')} master slides, "
          f"{manifest['distinctScriptureReferences']} distinct refs → {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
