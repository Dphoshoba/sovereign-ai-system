#!/usr/bin/env python3
"""
M12R-R2 — derived print-production files (originals preserved unchanged).

1. master-manuscript-print-edition-a4.pdf — A4 trim + 3 mm bleed canvas
   (216x303 mm), title page, contents, improved serif typography, running
   heads, folios, justified body, full-width artwork. Text is verbatim from
   the in-app content dump (no filler, no theological change).
2. posters-optimised/chapter-NN-*.pdf — A3 posters re-typeset for legibility
   at printed size (larger type, more leading).
Derived editions carry a visible PROPOSED / NOT-FOR-DISTRIBUTION stamp.
PDF/X-1a + CMYK conversion remains a prepress step (no Ghostscript here).
"""
import json, sys
from pathlib import Path
from fpdf import FPDF

FD = "/usr/share/fonts/truetype/dejavu/"
NAVY, GOLD, CREAM = (11, 25, 48), (212, 175, 55), (255, 248, 231)
STAMP = ("M12R DERIVED PRINT EDITION — PROPOSED, NOT FOR DISTRIBUTION. "
         "Originals preserved unchanged; text verbatim from the approved in-app content modules.")
BLEED, TRIM_W, TRIM_H = 3, 210, 297
W, H = TRIM_W + 2 * BLEED, TRIM_H + 2 * BLEED
M = BLEED + 14  # safe margin from trim edge


class PrintPdf(FPDF):
    def __init__(self, running=""):
        super().__init__(format=(W, H))
        self.add_font("serif", "", FD + "DejaVuSerif.ttf")
        self.add_font("serif", "B", FD + "DejaVuSerif-Bold.ttf")
        self.add_font("sans", "", FD + "DejaVuSans.ttf")
        self.add_font("sans", "B", FD + "DejaVuSans-Bold.ttf")
        self.set_margins(M, M, M)
        self.set_auto_page_break(True, margin=M)
        self._running = running

    def header(self):
        if self.page_no() == 1:
            return
        self.set_font("sans", "", 8)
        self.set_text_color(120, 120, 120)
        self.cell(0, 5, self._running, new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(*GOLD)
        self.set_line_width(0.3)
        self.line(M, self.get_y() + 1, W - M, self.get_y() + 1)
        self.ln(6)

    def footer(self):
        self.set_y(-M)
        self.set_font("sans", "", 7.5)
        self.set_text_color(140, 140, 140)
        self.cell(0, 4, "DERIVED PRINT EDITION — PROPOSED, NOT FOR DISTRIBUTION", new_x="LMARGIN", new_y="NEXT")
        self.cell(0, 4, f"{self.page_no()}", align="C")

    def hd(self, txt, size=18):
        self.set_font("serif", "B", size)
        self.set_text_color(*NAVY)
        self.multi_cell(0, size * 0.55, txt, new_x="LMARGIN", new_y="NEXT")
        self.set_text_color(0, 0, 0)

    def body(self, txt, size=11):
        self.set_font("serif", "", size)
        self.multi_cell(0, size * 0.52, txt, align="J", new_x="LMARGIN", new_y="NEXT")
        self.ln(2.2)

    def refs(self, txt):
        self.set_font("serif", "", 9.5)
        self.set_text_color(90, 90, 90)
        self.multi_cell(0, 4.6, txt, new_x="LMARGIN", new_y="NEXT")
        self.set_text_color(0, 0, 0)
        self.ln(1.5)


def refs_str(refs):
    return "; ".join(r["reference"] if isinstance(r, dict) else str(r) for r in refs or [])


def build_body(chapters, explorers, plates, art_root):
    pdf = PrintPdf("From Creation to Eternity — Master Teaching Manuscript (print edition)")
    starts = []

    def chapter(ch, epilogue=False):
        pdf.add_page()
        starts.append((("Epilogue — " if epilogue else f"Chapter {ch['sequence']} — ") + ch["title"], pdf.page_no()))
        pdf.hd(("Epilogue — " if epilogue else f"Chapter {ch['sequence']} — ") + ch["title"])
        if ch.get("subtitle"):
            pdf.set_font("serif", "", 12)
            pdf.set_text_color(90, 90, 90)
            pdf.multi_cell(0, 6, ch["subtitle"], align="J", new_x="LMARGIN", new_y="NEXT")
            pdf.set_text_color(0, 0, 0)
            pdf.ln(2)
        ill = ch.get("illustration") or {}
        name = Path(ill.get("src", "")).name
        art = next((Path(p["_file"]) for p in plates if Path(p["file"]).name == name), None)
        if art and art.exists():
            pdf.image(str(art), x=M, w=W - 2 * M)
            pdf.ln(3)
        if ch.get("foundationalScriptures"):
            pdf.refs("Foundational Scriptures (KJV): " + refs_str(ch["foundationalScriptures"]))
        for sec in ch.get("teachingSections") or []:
            if pdf.get_y() > H - M - 40:
                pdf.add_page()
            pdf.hd(sec.get("heading", ""), 14)
            pdf.body(sec.get("body", ""))
            if sec.get("furtherReading"):
                pdf.refs("Scripture (KJV): " + refs_str(sec["furtherReading"]))
    for ch in chapters:
        chapter(ch)
    ep = next((e for e in explorers if e["id"] == "rod-of-his-strength"), None)
    if ep:
        pdf.add_page()
        starts.append(("Epilogue — The Rod of His Strength and the Ark of Salvation (Psalm 110)", pdf.page_no()))
        pdf.hd("Epilogue — The Rod of His Strength and the Ark of Salvation")
        pdf.body(ep.get("introduction") or "")
        for e in ep.get("entries") or []:
            if pdf.get_y() > H - M - 40:
                pdf.add_page()
            pdf.hd(e.get("heading", ""), 14)
            pdf.body(e.get("body", ""))
    return pdf, starts


def build_front(chapters, starts, offset):
    pdf = PrintPdf("")
    pdf.add_page()
    pdf.ln(30)
    pdf.set_font("serif", "", 14)
    pdf.set_text_color(*GOLD)
    pdf.cell(0, 8, "Biblical Atlas — From Creation to Eternity", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(6)
    pdf.set_font("serif", "B", 30)
    pdf.set_text_color(*NAVY)
    pdf.multi_cell(0, 15, "The Biblical Atlas\nTeaching Manuscript", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(4)
    pdf.set_font("serif", "", 13)
    pdf.set_text_color(60, 60, 60)
    pdf.multi_cell(0, 7, "The Unfolding of God's Redemptive Purpose — ten teaching chapters\nand the Psalm 110 epilogue, The Rod of His Strength and the Ark of Salvation",
                   align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(10)
    pdf.set_font("serif", "", 12)
    pdf.cell(0, 8, "ECHOES & VISIONS", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("serif", "", 10)
    pdf.cell(0, 6, "Soli Deo Gloria", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(10)
    pdf.set_font("sans", "", 8)
    pdf.set_text_color(120, 120, 120)
    pdf.multi_cell(0, 4.2, STAMP, align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.multi_cell(0, 4.2, "All Scripture King James Version. Proposed print edition for owner review — no distribution.",
                   align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.add_page()
    pdf.hd("Contents", 20)
    pdf.ln(2)
    for title, p in starts:
        pdf.set_font("serif", "", 11.5)
        pdf.cell(W - 2 * M - 14, 7, title)
        pdf.cell(14, 7, str(p + offset), align="R", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(6)
    pdf.set_font("serif", "", 10)
    pdf.multi_cell(0, 5.4,
                   "How to use this edition: each chapter opens with its foundational Scriptures (KJV), its approved "
                   "teaching illustration, and its teaching sections in registry order. Scripture references close each "
                   "section. The epilogue completes the arc with the Psalm 110 synthesis, labelled throughout as the "
                   "teaching's interpretive framework. No dates are asserted for undated events; disputed chronological "
                   "questions are acknowledged as disputed.", align="J", new_x="LMARGIN", new_y="NEXT")
    return pdf


def build_poster(ch, plates, out):
    pdf = FPDF(format="A3")
    pdf.add_font("sans", "", FD + "DejaVuSans.ttf")
    pdf.add_font("sans", "B", FD + "DejaVuSans-Bold.ttf")
    pdf.add_page()
    pdf.set_fill_color(*NAVY)
    pdf.rect(0, 0, 297, 420, "F")
    pdf.set_margins(16, 14, 16)
    pdf.set_text_color(*GOLD)
    pdf.set_font("sans", "B", 34)
    pdf.set_y(16)
    pdf.multi_cell(0, 16, ch["title"].upper(), align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("sans", "", 16)
    pdf.set_text_color(*CREAM)
    pdf.multi_cell(0, 9, ch.get("subtitle") or "", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(3)
    art_name = Path((ch.get("illustration") or {}).get("src", "")).name
    art = next((Path(p["_file"]) for p in plates if Path(p["file"]).name == art_name), None)
    if art and art.exists():
        pdf.image(str(art), x=33, w=231)
        pdf.set_x(16)
    pdf.ln(6)
    pdf.set_font("sans", "B", 15)
    pdf.set_text_color(*GOLD)
    pdf.multi_cell(0, 9, "FOUNDATIONAL SCRIPTURES (KJV)", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("sans", "", 13)
    pdf.set_text_color(*CREAM)
    pdf.multi_cell(0, 7.5, refs_str(ch.get("foundationalScriptures")), align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(3)
    pdf.set_font("sans", "B", 14)
    pdf.set_text_color(*GOLD)
    pdf.multi_cell(0, 8, "TEACHING SECTIONS", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("sans", "", 13)
    pdf.set_text_color(*CREAM)
    for sec in ch.get("teachingSections") or []:
        pdf.multi_cell(0, 7.5, "•  " + sec.get("heading", ""), align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)
    pdf.set_font("sans", "", 9)
    pdf.set_text_color(200, 200, 200)
    pdf.multi_cell(0, 5, STAMP, align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.output(str(out))


def main():
    dump, repo = Path(sys.argv[1]), Path(sys.argv[2])
    data = json.loads(dump.read_text())
    chapters, explorers, plates = data["chapters"], data["explorers"], data["plates"]
    art_root = repo / "content/biblical-atlas/artwork"
    for p in plates:
        p["_file"] = str(art_root / p["file"])
        p["chapterSlug"] = p.get("chapterSlug") or p.get("relatedChapterIds", [None])[0]
    out = repo / "docs/biblical-atlas/m12r/print"
    (out / "posters-optimised").mkdir(parents=True, exist_ok=True)

    body, starts = build_body(chapters, explorers, plates, art_root)
    offset = 2  # title page + contents
    front = build_front(chapters, starts, offset)
    from pypdf import PdfWriter, PdfReader
    import io
    wr = PdfWriter()
    for part in (front, body):
        buf = io.BytesIO(part.output(dest=""))
        for pg in PdfReader(buf).pages:
            wr.add_page(pg)
    final = out / "master-manuscript-print-edition-a4.pdf"
    with open(final, "wb") as f:
        wr.write(f)
    print("print edition:", final, len(wr.pages), "pages")

    for ch in chapters:
        build_poster(ch, plates, out / "posters-optimised" / f"chapter-{ch['sequence']:02d}-optimised-a3.pdf")
    print("optimised posters:", len(chapters))


if __name__ == "__main__":
    main()
