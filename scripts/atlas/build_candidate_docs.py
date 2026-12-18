#!/usr/bin/env python3
"""Build DRAFT candidate epilogue resources from the verified in-app teaching text.

EV-ATLAS-FINAL-001 M04 (draft collection). Inputs: epilogue explorer JSON dump
(tsx -> /tmp/epilogue.json) + cross-resource-reconciliation.md (approved-changes
extraction). Outputs land in docs/biblical-atlas/resource-candidates/v0/.
Every file is watermarked DRAFT — PENDING REVIEW; unapproved theological
refinements are never represented as final. Originals are never touched.

Usage: resgen-venv/bin/python build_candidate_docs.py <epilogue.json> <repo-root>
"""
import hashlib
import json
import sys
from datetime import date
from pathlib import Path

from docx import Document
from docx.shared import Pt
from fpdf import FPDF
from pptx import Presentation
from pptx.slide import Slide
from pptx.util import Inches

DRAFT = "DRAFT CANDIDATE — PENDING AUTHORIAL REVIEW (EV-ATLAS-FINAL-001 M04). Not final; not approved; not for distribution."


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def stamp(doc: Document) -> None:
    p = doc.add_paragraph()
    r = p.add_run(DRAFT)
    r.bold = True
    r.font.size = Pt(9)


def scripture_text(refs: list) -> str:
    out = []
    for s in refs:
        out.append(s["reference"] if isinstance(s, dict) else str(s))
    return "; ".join(out)


def entry_doc(doc: Document, data: dict, flow: bool, artwork: Path | None) -> None:
    doc.add_heading(data.get("title", "The Rod of His Strength"), 0)
    sub = doc.add_paragraph()
    sub.add_run("Echoes & Visions Biblical Teaching Atlas — Epilogue (Psalm 110)").italic = True
    stamp(doc)
    if artwork:
        doc.add_picture(str(artwork), width=Inches(6.5))
        cap = doc.add_paragraph()
        cap.add_run("The Rod of His Strength and the Ark of Salvation — approved master illustration "
                    "(R8 acceptance, David George, 2026-12-18). The three chains are an illustrative "
                    "devotional framework (Hebrews 6:17-20).").italic = True
    doc.add_paragraph(f"Generated {date.today().isoformat()} from the verified in-app epilogue explorer "
                      f"(content/biblical-atlas/explorers/rod-of-his-strength.ts). Status: draft/pending-review.")
    if data.get("qualifications"):
        doc.add_heading("Interpretive safeguards (verbatim)", 1)
        for q in data["qualifications"]:
            doc.add_paragraph(q, style="List Bullet")
    tables = data.get("comparisonTables") or []
    for t in tables:
        doc.add_heading(t.get("title", "Overview"), 1)
        rows = t.get("rows", [])
        if rows:
            tbl = doc.add_table(rows=len(rows), cols=len(rows[0]))
            tbl.style = "Light Grid Accent 1"
            for i, row in enumerate(rows):
                for j, cell in enumerate(row):
                    tbl.cell(i, j).text = str(cell)
    if data.get("christFocus"):
        doc.add_heading("Christ focus", 1)
        doc.add_paragraph(str(data["christFocus"]))
    for prog in data.get("progressions") or []:
        doc.add_heading(prog.get("title", "Progression") if isinstance(prog, dict) else "Progression", 1)
        if isinstance(prog, dict):
            for step in prog.get("steps", prog.get("rows", [])):
                doc.add_paragraph(" → ".join(str(c) for c in step) if isinstance(step, list) else str(step), style="List Number")
            if prog.get("caption"):
                doc.add_paragraph(str(prog["caption"])).italic = True
    for ps in data.get("provisionSets") or []:
        doc.add_heading((ps.get("title") or ps.get("id", "Provision set")) if isinstance(ps, dict) else "Provision set", 1)
        if isinstance(ps, dict):
            for item in ps.get("provisions", ps.get("items", [])):
                if isinstance(item, dict):
                    label = item.get("label") or item.get("name") or ""
                    note = item.get("note") or item.get("text") or ""
                    refs = item.get("reference") or {}
                    refstr = refs.get("reference", "") if isinstance(refs, dict) else str(refs)
                    doc.add_paragraph(f"{label}: {note} ({refstr})" if refstr else f"{label}: {note}", style="List Bullet")
                else:
                    doc.add_paragraph(str(item), style="List Bullet")
    doc.add_heading("Teaching entries", 1)
    for e in data.get("entries", []):
        doc.add_heading(e.get("heading", e.get("id", "")), 2)
        doc.add_paragraph(e.get("body", ""))
        refs = scripture_text(e.get("scriptures", []))
        if refs:
            p = doc.add_paragraph()
            p.add_run("Scripture: ").bold = True
            p.add_run(refs + " (KJV)")
        meta = doc.add_paragraph()
        meta.add_run(f"Classification: {e.get('classification', '—')} · Origin: {e.get('origin', '—')}").italic = True
        if not flow:
            doc.add_paragraph("For meditation (no questions added — manuscript-derived questions await the author):").italic = True
    if data.get("reflection"):
        doc.add_heading("Reflection", 1)
        r = data["reflection"]
        for item in (r if isinstance(r, list) else [r]):
            doc.add_paragraph(str(item) if not isinstance(item, dict) else json.dumps(item), style="List Bullet")
    if data.get("application"):
        doc.add_heading("Application", 1)
        a = data["application"]
        for item in (a if isinstance(a, list) else [a]):
            doc.add_paragraph(str(item) if not isinstance(item, dict) else json.dumps(item), style="List Bullet")
    prov = data.get("provenance")
    if prov:
        doc.add_heading("Provenance", 1)
        doc.add_paragraph(json.dumps(prov, indent=1) if isinstance(prov, (dict, list)) else str(prov))


def poster_pdf(out: Path, data: dict, artwork: Path | None) -> None:
    pdf = FPDF(format="A3")
    # Unicode TTF (em-dashes/ellipsis in the teaching text); DejaVu ships with the OS.
    # ponytail: no italic variant registered — style="I" falls back to regular; add DejaVuSans-Oblique if ever packaged.
    fd = "/usr/share/fonts/truetype/dejavu/"
    pdf.add_font("dj", "", fd + "DejaVuSans.ttf")
    pdf.add_font("dj", "B", fd + "DejaVuSans-Bold.ttf")
    pdf.add_font("dj", "I", fd + "DejaVuSans.ttf")
    F = "dj"
    pdf.add_page()
    pdf.set_fill_color(11, 25, 48)
    pdf.rect(0, 0, 297, 420, "F")
    pdf.set_text_color(212, 175, 55)
    pdf.set_font(F, "B", 34)
    pdf.set_y(20)
    pdf.cell(0, 16, "THE ROD OF HIS STRENGTH", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font(F, "", 16)
    pdf.set_text_color(255, 248, 231)
    pdf.cell(0, 10, "Psalm 110 — Christ enthroned, the Spirit's ministry, the willing people", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(8)
    pdf.set_draw_color(212, 175, 55)
    pdf.set_line_width(0.8)
    if artwork:
        pdf.image(str(artwork), x=30, y=pdf.get_y(), w=237)
    else:
        pdf.rect(30, pdf.get_y(), 237, 150)
        pdf.set_xy(30, pdf.get_y() + 60)
        pdf.set_font(F, "I", 14)
        pdf.cell(237, 10, "[ ARTWORK PLACEHOLDER — panoramic Rod & Dove master artwork (asset request R8) ]", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.set_y(190)
    pdf.set_x(pdf.l_margin)
    pdf.set_font(F, "B", 14)
    pdf.set_text_color(212, 175, 55)
    tables = data.get("comparisonTables") or []
    for t in tables:
        pdf.cell(0, 8, t.get("title", ""), new_x="LMARGIN", new_y="NEXT")
        pdf.set_font(F, "", 11)
        pdf.set_text_color(255, 248, 231)
        for row in t.get("rows", [])[:8]:
            pdf.cell(0, 7, " | ".join(str(c)[:90] for c in row), new_x="LMARGIN", new_y="NEXT")
        pdf.set_font(F, "B", 14)
        pdf.set_text_color(212, 175, 55)
    pdf.ln(4)
    pdf.cell(0, 8, "Key Scriptures (KJV)", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font(F, "", 11)
    pdf.set_text_color(255, 248, 231)
    for e in data.get("entries", [])[:13]:
        pdf.set_x(pdf.l_margin)
        pdf.multi_cell(0, 6, f"{e.get('heading','')} — {scripture_text(e.get('scriptures', []))}")
    pdf.set_y(395)
    pdf.set_font(F, "I", 9)
    pdf.set_text_color(255, 255, 255)
    pdf.multi_cell(0, 5, DRAFT)
    pdf.output(str(out))


def deck_pptx(out: Path, data: dict, artwork: Path | None) -> None:
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    def slide() -> Slide:
        return prs.slides.add_slide(blank)

    def text(sl, top, txt, size=18, bold=False, left=0.6, width=12.1, height=1.2):
        box = sl.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
        tf = box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = txt
        p.font.size = Pt(size)
        p.font.bold = bold
        return tf

    s = slide()
    text(s, 2.4, "THE ROD OF HIS STRENGTH", 44, True)
    text(s, 3.5, "Psalm 110 — Epilogue of the Echoes & Visions Biblical Teaching Atlas", 20)
    text(s, 6.6, DRAFT, 10)
    s = slide()
    if artwork:
        s.shapes.add_picture(str(artwork), Inches(1.5), Inches(1.0), width=Inches(10.3))
        text(s, 6.3, "The Rod of His Strength and the Ark of Salvation — approved master illustration (R8, 2026-12-18)", 12)
    else:
        text(s, 0.4, "[ Artwork placeholder — panoramic Rod & Dove master artwork (asset request R8) ]", 16, True)
    text(s, 6.9, DRAFT, 10)
    for q in (data.get("qualifications") or [])[:4]:
        s = slide()
        text(s, 0.4, "Interpretive safeguard", 24, True)
        text(s, 1.4, q, 18, height=5)
        text(s, 6.9, DRAFT, 10)
    for t in (data.get("comparisonTables") or []):
        s = slide()
        text(s, 0.3, t.get("title", ""), 24, True)
        rows = t.get("rows", [])[:10]
        y = 1.3
        for row in rows:
            text(s, y, " | ".join(str(c)[:110] for c in row), 12, height=0.6)
            y += 0.55
        text(s, 6.9, DRAFT, 10)
    for e in data.get("entries", []):
        s = slide()
        text(s, 0.3, e.get("heading", e.get("id", "")), 26, True)
        body = e.get("body", "")
        text(s, 1.3, body if len(body) <= 900 else body[:900] + " …", 14, height=4.6)
        refs = scripture_text(e.get("scriptures", []))
        if refs:
            text(s, 6.2, f"Scripture (KJV): {refs}", 12)
        text(s, 6.9, f"Classification: {e.get('classification','—')} · Origin: {e.get('origin','—')} · {DRAFT}", 9)
    s = slide()
    text(s, 3.0, "Soli Deo Gloria — To God Alone Be the Glory", 28, True)
    text(s, 6.6, DRAFT, 10)
    prs.save(str(out))


def approved_changes(out_md: Path, repo: Path) -> None:
    ledger = (repo / "docs/biblical-atlas/cross-resource-reconciliation.md").read_text(encoding="utf-8")
    marker = "### M02 objective editorial corrections"
    idx = ledger.find(marker)
    section = ledger[idx:] if idx >= 0 else "(M02 section not found)"
    end = section.find("\n## ")
    if end > 0:
        section = section[:end]
    out_md.write_text(
        "# Approved Changes Compilation — input for the ONE coordinated master-resource regeneration\n\n"
        f"{DRAFT}\n\nPurpose: single actionable list of every authorially approved wording change\n"
        "(AUTH-001 nine corrections, AUTH-002 F01 pair) and every M02 objective correction\n"
        "(implemented + verified; final approval pending), extracted verbatim from the cumulative\n"
        "reconciliation ledger — the single source of truth. Applied to master manuscript, workbook,\n"
        "posters and presentations only at the coordinated regeneration after M09 decisions.\n\n"
        "---\n\n" + section + "\n\n(Batch 1 AUTH-001/AUTH-002 rows: see ledger sections above this extract.)\n",
        encoding="utf-8",
    )


def main() -> None:
    epilogue_json, repo_root = Path(sys.argv[1]), Path(sys.argv[2])
    data = json.loads(epilogue_json.read_text(encoding="utf-8"))
    out = repo_root / "docs/biblical-atlas/resource-candidates/v0/epilogue"
    out.mkdir(parents=True, exist_ok=True)
    artwork = repo_root / "content/biblical-atlas/artwork/epilogue-panorama-rod-dove_v1.png"
    artwork = artwork if artwork.exists() else None

    study = Document()
    entry_doc(study, data, flow=False, artwork=artwork)
    study.save(out / "E11_The_Rod_of_His_Strength_Companion_Study.docx")

    manu = Document()
    entry_doc(manu, data, flow=True, artwork=artwork)
    manu.save(out / "E11_The_Rod_of_His_Strength_Teaching_Manuscript.docx")

    poster_pdf(out / "E11_The_Rod_of_His_Strength_poster_DRAFT.pdf", data, artwork)
    deck_pptx(out / "E11_The_Rod_of_His_Strength_presentation_DRAFT.pptx", data, artwork)
    approved_changes(out / "approved-changes-compilation.md", repo_root)

    manifest = {
        "generatedUtc": date.today().isoformat(),
        "generator": "scripts/atlas/build_candidate_docs.py",
        "source": {
            "module": "content/biblical-atlas/explorers/rod-of-his-strength.ts",
            "sha256": sha256(repo_root / "content/biblical-atlas/explorers/rod-of-his-strength.ts"),
        },
        "artwork": {"file": artwork.name, "sha256": sha256(artwork)} if artwork else None,
        "status": "draft/pending-review — not final, not approved, not distributed",
        "files": [],
    }
    for f in sorted(out.iterdir()):
        if f.name == "manifest.json":
            continue
        manifest["files"].append({"file": f.name, "bytes": f.stat().st_size, "sha256": sha256(f)})
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(json.dumps({f["file"]: f["sha256"][:16] for f in manifest["files"]}, indent=1))
    print("CANDIDATE COLLECTION v0 BUILT:", out)


if __name__ == "__main__":
    main()
