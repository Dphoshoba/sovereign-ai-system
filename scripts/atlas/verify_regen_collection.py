import json, zipfile, hashlib
from pathlib import Path
V1 = Path(__file__).resolve().parents[2] / "docs/biblical-atlas/regenerated-collection/v1"
m = json.loads((V1 / "MANIFEST.json").read_text())
print("manifest files:", len(m["files"]), "| slides:", m.get("masterPresentationSlides"), "| refs:", m.get("distinctScriptureReferences"))
print("zip in manifest:", "master-collection-v1.zip" in m["files"])
# verify every manifest checksum
bad = []
for rel, info in m["files"].items():
    p = V1 / rel
    if not p.exists():
        bad.append((rel, "missing")); continue
    if hashlib.sha256(p.read_bytes()).hexdigest() != info["sha256"]:
        bad.append((rel, "sha mismatch"))
print("checksum verification:", "ALL OK" if not bad else bad)
# zip listing
z = zipfile.ZipFile(V1 / "master-collection-v1.zip")
names = z.namelist()
print("zip entries:", len(names), "| bad:", z.testzip())
# PDF/docx/pptx spot checks
from pypdf import PdfReader
for f in ["master-manuscript-revised-v1.pdf", "teaching-workbook-revised-v1.pdf", "posters/chapter-02-promised-seed-v1.pdf", "epilogue-cinematic-poster-v1.pdf"]:
    r = PdfReader(str(V1 / f))
    t0 = (r.pages[0].extract_text() or "")[:120].replace("\n", " ")
    print(f, "->", len(r.pages), "pages |", t0)
import docx
d = docx.Document(str(V1 / "master-manuscript-revised-v1.docx"))
paras = len(d.paragraphs)
full = "\n".join(p.text for p in d.paragraphs)
print("master docx paragraphs:", paras)
for probe in ["conceived by the Holy Ghost", "prepared body", "shall be in your flesh", "drink of the brook in the way", "REGENERATED EDITION v1", "Abraham built an altar between Bethel and Hai", "illustrative analogy"]:
    print("  contains", repr(probe), "->", probe in full)
from pptx import Presentation
pr = Presentation(str(V1 / "master-presentation-revised-v1.pptx"))
n = sum(1 for _ in pr.slides)
notes_slides = sum(1 for s in pr.slides if s.has_notes_slide and s.notes_slide.notes_text_frame.text.strip())
print("master pptx slides:", n, "| slides with notes:", notes_slides)
