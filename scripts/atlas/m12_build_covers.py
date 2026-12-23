#!/usr/bin/env python3
"""
M12-02 cover mockups — generates one HTML cover per product family from the
approved gallery plate artwork (content/biblical-atlas/gallery.ts) and the
Atlas brand tokens (atlas.css :root). Captured to JPEG in the browser at
800x1200 (2:3 trade ratio). Every cover carries a visible PROPOSED MOCKUP
badge — these are design proposals for owner review, never print-ready files.
"""
import os

ROOT = "/mnt/c/Users/David/echoes-visions-nextjs-cta-ev-atlas-01"
OUT = f"{ROOT}/docs/biblical-atlas/m12/covers"
os.makedirs(OUT, exist_ok=True)
ART = "../../../../content/biblical-atlas/artwork"  # relative from OUT

NAVY, GOLD, CREAM = "#0b1930", "#d4af37", "#fff8e7"

# family -> (title lines, subtitle, plate file, plate label)
COVERS = {
    "1-master-manuscript": (["The Biblical Atlas", "Teaching Manuscript"], "From Creation to Eternity — the complete master manuscript", "image17_v2.png", "Plate 07 — Salvation (corrected edition v2)"),
    "2-workbook": (["The Biblical Atlas", "Study Workbook"], "Companion workbook to the ten teaching chapters", "image13_v2.png", "Plate 03 — The Covenants of God (corrected edition v2)"),
    "3-chapter-pack": (["The Biblical Atlas", "Chapter Teaching Pack"], "Representative cover — one per chapter (ten packs)", "image12_v2.png", "Plate 02 — The Promised Seed (corrected edition v2)"),
    "4-master-deck": (["The Biblical Atlas", "Teaching Presentation"], "113 slides — the complete teaching deck", "image20.jpg", "Plate 10 — Jesus Christ, The Centre"),
    "5-chapter-presentations": (["The Biblical Atlas", "Chapter Presentations"], "Ten individual chapter decks", "image14.jpg", "Plate 04 — The Blood"),
    "6-poster-collection": (["The Biblical Atlas", "Illustrated Poster Collection"], "Eleven A3 teaching plates", "image19.jpg", "Plate 09 — Paradise Lost to Paradise Restored"),
    "7-rod-ark-epilogue": (["The Rod of His Strength", "and the Ark of Salvation"], "The Psalm 110 epilogue collection", "epilogue-panorama-rod-dove_v1.png", "Plate 11 — R8 approved epilogue panorama"),
    "8-complete-bundle": (["The Complete", "Biblical Atlas"], "From Creation to Eternity — the full 33-file teaching collection", "image2.png", "Plate 01 — The Master Timeline"),
    "9-institutional": (["The Biblical Atlas", "Church & College Edition"], "Institutional teaching packages — licensed multi-user", "image16_v3.png", "Plate 06 — The Dwelling of God (corrected edition v3)"),
}

TEMPLATE = """<!doctype html><html><head><meta charset="utf-8"><style>
 html,body{{margin:0;padding:0}}
 .cover{{width:800px;height:1200px;background:{navy};color:{cream};font-family:Georgia,'Times New Roman',serif;
   position:relative;box-sizing:border-box;padding:36px}}
 .rule{{position:absolute;inset:22px;border:2px solid {gold};pointer-events:none}}
 .rule2{{position:absolute;inset:30px;border:1px solid {gold};opacity:.6;pointer-events:none}}
 .badge{{position:absolute;top:44px;right:44px;background:{gold};color:{navy};font:bold 13px/1 sans-serif;
   letter-spacing:.08em;padding:8px 10px;text-transform:uppercase;z-index:3}}
 .series{{text-align:center;font:italic 20px Georgia,serif;color:{gold};margin:74px 120px 6px;letter-spacing:.04em}}
 .frame{{margin:18px 40px 0;background:{cream};padding:14px;border:1px solid {gold}}}
 .frame img{{display:block;width:100%;height:560px;object-fit:contain;background:{cream}}}
 .plate{{text-align:center;font:12px Georgia,serif;color:{cream};opacity:.75;margin-top:8px}}
 h1{{text-align:center;font-size:52px;line-height:1.12;margin:30px 20px 0;color:{cream};font-weight:normal}}
 h1 b{{color:{gold};font-weight:normal}}
 .sub{{text-align:center;font:italic 21px Georgia,serif;color:{cream};opacity:.9;margin:16px 60px 0}}
 .wordmark{{position:absolute;bottom:48px;left:0;right:0;text-align:center}}
 .wordmark .ev{{font:26px Georgia,serif;letter-spacing:.22em;color:{gold}}}
 .wordmark .sdg{{font:italic 13px Georgia,serif;color:{cream};opacity:.7;margin-top:6px}}
</style></head><body><div class="cover">
 <div class="rule"></div><div class="rule2"></div>
 <div class="badge">Proposed cover mockup — not for distribution</div>
 <div class="series">Biblical Atlas — From Creation to Eternity</div>
 <div class="frame"><img src="{art}/{img}" alt="{plate}"><div class="plate" style="color:#111827;opacity:.8">{plate}</div></div>
 <h1>{t1}<br><b>{t2}</b></h1>
 <div class="sub">{sub}</div>
 <div class="wordmark"><div class="ev">ECHOES &amp; VISIONS</div><div class="sdg">Soli Deo Gloria</div></div>
</div></body></html>"""

for slug, (titles, sub, img, plate) in COVERS.items():
    html = TEMPLATE.format(navy=NAVY, gold=GOLD, cream=CREAM, art=ART, img=img,
                           plate=plate, t1=titles[0], t2=titles[1], sub=sub)
    open(f"{OUT}/cover-{slug}.html", "w").write(html)
    print("cover-", slug, ".html", sep="")

# Contact sheet — all nine covers, 3x3 grid (M12R R1)
cells = "".join(
    f'<figure><img src="cover-{slug}.jpg" alt="{label}"><figcaption>{n}. {label}</figcaption></figure>'
    for n, (slug, (_t, _s, _i, label)) in enumerate(
        [(k, v) for k, v in sorted(COVERS.items(), key=lambda kv: int(kv[0].split("-")[0]))], 1)
)
open(f"{OUT}/contact-sheet.html", "w").write(f"""<!doctype html><html><head><meta charset="utf-8"><style>
 html,body{{margin:0;background:{NAVY};font-family:Georgia,serif;color:{CREAM}}}
 h1{{text-align:center;font-size:26px;color:{GOLD};padding:22px 0 4px;margin:0;font-weight:normal}}
 p.sub{{text-align:center;font-style:italic;margin:0 0 18px;opacity:.85}}
 .grid{{display:grid;grid-template-columns:repeat(3,400px);gap:18px;justify-content:center;padding:0 24px 30px}}
 figure{{margin:0;background:{CREAM};border:1px solid {GOLD};padding:8px}}
 img{{display:block;width:100%;height:auto}}
 figcaption{{color:#111827;font-size:13px;padding:6px 2px 2px;text-align:center}}
</style></head><body>
<h1>Echoes &amp; Visions — Biblical Atlas cover contact sheet</h1>
<p class="sub">Proposed cover mockups (aspect-preserving placement, approved artwork) — NOT FOR DISTRIBUTION</p>
<div class="grid">{cells}</div>
</body></html>""")
print("contact-sheet.html written")
print("9 covers written to", OUT)
