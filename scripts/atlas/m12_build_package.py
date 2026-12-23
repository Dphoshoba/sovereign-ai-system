#!/usr/bin/env python3
"""
M12-01 consolidated owner-review package — self-contained HTML (base64 images)
generated from committed artifacts only. Regenerable evidence; re-run as
decisions land. Output: docs/biblical-atlas/m12/m12-owner-review-package.html
"""
import base64, json, os, re

ROOT = "/mnt/c/Users/David/echoes-visions-nextjs-cta-ev-atlas-01"
M11 = f"{ROOT}/docs/biblical-atlas/m11"
M12 = f"{ROOT}/docs/biblical-atlas/m12"
CAP = f"{M11}/captures"
COV = f"{M12}/covers"
SMP = f"{M12}/samples"

def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode()

def img(path, alt, cls="shot"):
    return f'<img class="{cls}" src="data:image/jpeg;base64,{b64(path)}" alt="{alt}">'

def md_html(md):
    """Minimal markdown → HTML: tables, headings, lists, paragraphs, inline b/code/links."""
    def inline(s):
        s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
        s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
        s = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r'<a href="\2">\1</a>', s)
        s = re.sub(r"(?<!\()(https?://[^\s<)]+)", r'<a href="\1">\1</a>', s)
        return s
    out, rows, items = [], [], []
    def flush_rows():
        if rows:
            out.append(table(rows))
            rows.clear()
    def flush_items():
        if items:
            out.append("<ul>" + "".join(f"<li>{inline(i)}</li>" for i in items) + "</ul>")
            items.clear()
    for line in md.splitlines():
        st = line.strip()
        if st.startswith("|"):
            flush_items()
            cells = [c.strip() for c in st.strip("|").split("|")]
            if all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
                continue
            rows.append([inline(c) for c in cells])
        elif re.match(r"^-{3,}$|^\*{3,}$", st):
            flush_rows(); flush_items()
        elif st.startswith("#"):
            flush_rows(); flush_items()
            level = len(st) - len(st.lstrip("#"))
            text = st.lstrip("#").strip()
            if level >= 2:
                out.append(f"<h3>{inline(text)}</h3>")
        elif re.match(r"^[-*+] ", st):
            flush_rows()
            items.append(st[2:])
        elif re.match(r"^\d+[.)] ", st):
            flush_rows()
            items.append(re.sub(r"^\d+[.)] ", "", st))
        elif st.startswith("> "):
            flush_rows(); flush_items()
            out.append(f"<p style='border-left:4px solid #d4af37;padding-left:10px'>{inline(st[2:])}</p>")
        elif st:
            flush_rows(); flush_items()
            out.append(f"<p>{inline(st)}</p>")
        else:
            flush_rows(); flush_items()
    flush_rows(); flush_items()
    return "\n".join(out)

def md_tables(md):
    """Convert markdown pipe-tables to HTML tables (first line = header)."""
    out, rows = [], []
    for line in md.splitlines():
        if line.strip().startswith("|"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
                continue
            rows.append(cells)
        else:
            if rows:
                out.append(table(rows))
                rows = []
    if rows:
        out.append(table(rows))
    return "\n".join(out)

def table(rows):
    head = "".join(f"<th>{c}</th>" for c in rows[0])
    body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows[1:])
    return f"<table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>"

CAPTURES = [
    ("learn-landing", "Free learning landing (draft, editor-only)"),
    ("learn-chapter", "Teaching chapter — Master Timeline"),
    ("learn-timeline", "Master Timeline explorer"),
    ("learn-search", "Scripture search & cross-references"),
    ("learn-pathways", "Study pathways with local progress"),
    ("learn-gallery", "Illustrated plate gallery"),
    ("learn-explore-rod", "Rod of His Strength explorer (Psalm 110 epilogue)"),
    ("store-catalogue", "Storefront prototype (synthetic products)"),
]
COVERS = [
    ("8-complete-bundle", "Flagship: Complete Biblical Atlas bundle"),
    ("1-master-manuscript", "Master teaching manuscript"),
    ("2-workbook", "Companion study workbook"),
    ("3-chapter-pack", "Chapter teaching pack (representative)"),
    ("4-master-deck", "Complete teaching presentation"),
    ("5-chapter-presentations", "Ten individual chapter presentations"),
    ("6-poster-collection", "Illustrated poster collection"),
    ("7-rod-ark-epilogue", "Rod of His Strength & Ark of Salvation collection"),
    ("9-institutional", "Church & college institutional edition"),
]
SAMPLES = [
    ("sample-manuscript-p1.jpg", "Master manuscript — page 1"),
    ("sample-manuscript-p2.jpg", "Master manuscript — page 2"),
    ("sample-workbook-p1.jpg", "Study workbook — page 1"),
    ("sample-poster-ch01-p1.jpg", "Chapter 01 poster (A3)"),
    ("sample-poster-epilogue-p1.jpg", "Epilogue cinematic poster (A3)"),
]

D_DECISIONS = [
    ("D1", "Documentary structure & runtime envelope (prologue + 10 chapters + epilogue culmination, ~110-125')"),
    ("D2", "Approval of each of the 17 [DRAFT CONNECTIVE] narration lines (pilot adds its own marked lines)"),
    ("D3", "Registry-order confirmation for the ten chapters"),
    ("D4", "No-dates rule for all on-screen chronology"),
    ("D5", "Plate draft-metadata reconciliation before screen use"),
    ("D6", "Plate 05 intake note review"),
    ("D7", "Regenerated-collection v1 acceptance status for companion products (MANIFEST stamp pending)"),
    ("D8", "Music clearance programme + budget envelope"),
    ("D9", "KJV territory position verification (UK caps vs public domain elsewhere)"),
    ("D10", "Production HOLD applies to every multimedia tier"),
    ("D11", "NEW-01…NEW-12 asset commissioning (ram-only lock; containment-locked anchor animation)"),
    ("D12", "Short-form + podcast lists and the safeguard-caption rule"),
    ("D13", "Narrator casting + KJV pronunciation standards"),
    ("D14", "Verification-gate ratification for multimedia"),
]
TIERS = [
    ("T1", "Local church / single study group", "299/yr or 749 perpetual (proposal)"),
    ("T2", "Multi-site church / network", "scaled per-site (proposal)"),
    ("T3", "Christian school / college classroom", "499/yr or 1,249 perpetual (proposal)"),
    ("T4", "Bible college / seminary library", "site licence + reading-room (proposal)"),
]
APPROVED = [
    "M10-A production GO (FINAL-015/018) — deployed dpl_Cv9h… @ 9e00891f, tag v2.1, now SEALED",
    "Artwork: plates 02/05/07 corrected editions, plate 06 v3 FINAL, plate 08 → image18_v2, plate 01 as-is, R8 epilogue panorama (plate 11)",
    "Batch 1 confirmations + TR-03…TR-14 refinements (FINAL-002)",
    "33-file regenerated collection + 113-slide master deck — conditionally accepted (J)",
    "Cambridge UP application: COMPLETE-FINAL, submitted & acknowledged (written permission pending)",
    "M11 readiness report at 0b76b16e acknowledged (M12 baseline)",
]
PENDING = [
    "Cambridge written permission (gates ALL sale; UK quotation caps exceeded: 28.420% / 27.354%)",
    "M11 §11-A pricing & licence proposals (9 families) — incl. bundle 99 vs 195 separate",
    "M11 §11-B D1–D14 multimedia decisions (listed below)",
    "M11 §11-C ministry pathway + T1–T4 licence framework + free-tier resource list",
    "M11 §11-D ENCRYPTION_KEY sequencing (set key + dual-read before first connector use) & commerce direction",
    "M12: commerce provider (Stripe Checkout + Stripe Tax Basic proposed, m12-04)",
    "M12: POD pilot (IngramSpark A4 premium-colour paperback; ISBN spend AUD 143; proof spend) — m12-05",
    "M12: pilot narration connectives + music brief + PILOT-NEW artwork requests (m12-06 §7)",
    "M12: tax-agent consultation before any go-live (m12-04 §4 condition)",
    "M12: animatic cut-down acceptance as pilot visualisation (silent; no music embedded)",
]

m04 = open(f"{M12}/m12-04-commerce-evaluation.md").read()
m05 = open(f"{M12}/m12-05-pod-pilot.md").read()
m06 = open(f"{M12}/m12-06-documentary-pilot-package.md").read()
m07 = open(f"{M12}/m12-07-encryption-phase1.md").read()
recon = json.load(open(f"{M12}/bundle-reconciliation.json"))

rec_block = m04[m04.index("## 4. Recommendation"):m04.index("## 5. Secure production architecture")]
pilot_story = m06[m06.index("## 3. Shot-by-shot storyboard"):m06.index("## 4. Visual asset inventory")]
music_brief = m06[m06.index("## 5. Original music direction"):m06.index("## 6. Safeguard compliance")]
checklist = m06[m06.index("## 7. Authorial review checklist"):m06.index("## 8. Distribution note")]

H = []
H.append("""<!doctype html><html><head><meta charset="utf-8">
<title>M12 — Owner Review Package (Echoes &amp; Visions Biblical Atlas)</title>
<style>
 body{font:15px/1.55 Georgia,serif;color:#111827;background:#fff8e7;margin:0}
 .wrap{max-width:1000px;margin:0 auto;padding:32px 28px 80px}
 h1{font-size:30px;color:#0b1930;border-bottom:3px solid #d4af37;padding-bottom:10px}
 h2{font-size:22px;color:#0b1930;margin-top:42px;border-left:6px solid #d4af37;padding-left:10px}
 h3{font-size:17px;color:#0b1930}
 table{border-collapse:collapse;width:100%;font-size:13px;margin:10px 0}
 th,td{border:1px solid #c9b98a;padding:6px 8px;text-align:left;vertical-align:top}
 th{background:#0b1930;color:#fff8e7}
 .guard{background:#0b1930;color:#fff8e7;padding:14px 18px;border-left:8px solid #d4af37}
 .badge{display:inline-block;background:#d4af37;color:#0b1930;font:bold 12px sans-serif;padding:4px 8px;letter-spacing:.06em}
 img.shot{width:48%;margin:6px 1%;border:1px solid #0b1930}
 img.cover{width:30%;margin:8px 1.4%;border:1px solid #0b1930}
 img.sample{width:44%;margin:8px 1%;border:1px solid #0b1930}
 .ok{color:#065f46;font-weight:bold}.pend{color:#92400e;font-weight:bold}
 pre{background:#fff;border:1px solid #c9b98a;padding:10px;white-space:pre-wrap;font:12px/1.5 monospace}
 .sign{margin-top:50px;border:2px solid #0b1930;padding:18px}
</style></head><body><div class="wrap">""")
H.append("<h1>M12 — Consolidated Owner Review Package</h1>")
H.append("<p><span class='badge'>PROPOSALS ONLY — NOTHING ACTIVATED</span> <span class='badge'>PRODUCTION HOLD</span> <span class='badge'>publicationEligible: false</span></p>")
H.append("<div class='guard'><b>Guards held throughout:</b> production v2.1 sealed and untouched; no live payments, listings, orders, spend, correspondence or key rotation; Cambridge written permission pending gates all sale; every preview below is editor-only and non-indexable. This package consolidates <b>one</b> owner review — approving an item here is authorial/commercial acceptance, <b>not</b> publication or launch authorisation (FINAL-009 discipline).</div>")

H.append("<h2>1. Protected previews (actual captures, production build)</h2>")
for slug, alt in CAPTURES:
    H.append(img(f"{CAP}/{slug}-desktop.jpg", alt) )
    H.append(img(f"{CAP}/{slug}-mobile.jpg", alt + " (mobile)"))
    H.append(f"<p><b>{alt}</b> — desktop + mobile, captured from the production build under an editor session; anonymous visitors get 307→/login.</p>")

H.append("<h2>2. Publication samples (from the verified 33-file collection)</h2>")
for f, alt in SAMPLES:
    H.append(img(f"{SMP}/{f}", alt, "sample"))
    H.append(f"<p><b>{alt}</b></p>")
for f, alt in [("sample-manuscript-text.txt", "Master manuscript — opening text sample"), ("sample-epilogue-text.txt", "Epilogue teaching manuscript — opening text sample")]:
    H.append(f"<h3>{alt}</h3><pre>{open(f'{SMP}/{f}').read()[:2200]}…</pre>")
H.append("<h3>Derived print-edition samples (M12R-R2, A4+3mm bleed; optimised A3 poster)</h3>")
PRS = f"{M12.replace('/m12', '/m12r')}/print/samples"
for f, alt in [("print-title-p1.jpg", "Print edition — title page"),
               ("print-chapter-p3.jpg", "Print edition — chapter opening (full-width approved artwork)"),
               ("poster-01-optimised-a3.jpg", "Optimised A3 poster — Master Timeline")]:
    H.append(img(f"{PRS}/{f}", alt, "sample"))
    H.append(f"<p><b>{alt}</b></p>")

H.append("<h2>3. Product covers (proposed mockups, approved artwork)</h2>")
for slug, alt in COVERS:
    H.append(img(f"{COV}/cover-{slug}.jpg", alt, "cover"))
    H.append(f"<p><b>{alt}</b></p>")

H.append(img(f"{COV}/contact-sheet.jpg", "Cover contact sheet — all nine families (M12R R1)", "sample"))
H.append("<p><b>Contact sheet — nine families, aspect-preserving placement, approved artwork only.</b></p>")

H.append("<h2>4. Exact contents — bundle reconciliation</h2>")
H.append(f"<p>Reconciliation status: <span class='{'ok' if recon['reconciled'] else 'pend'}'>{'RECONCILED' if recon['reconciled'] else 'MISMATCH'}</span> against MANIFEST.json ({recon['manifestFileCount']} files, {recon['manifestSlides']} slides). Every family's file list matches the manifest byte-for-byte where cited.</p>")
rows = [["Family", "Files in manifest", "All OK", "Generated at fulfilment"]]
for fam, v in recon["families"].items():
    rows.append([fam, str(v["files"]), "yes" if v["allOk"] else "NO", "; ".join(v["generated"]) or "—"])
H.append(table(rows))

H.append("<h2>5. Pricing proposals (AUD — owner approval required)</h2>")
H.append(table([
    ["Family", "Proposed AUD", "Grounding"],
    ["1 Master manuscript", "digital 29; paperback 24.95–26.95", "Ingram 5.27 / KDP 6.42 print cost"],
    ["2 Workbook", "digital 19; saddle-stitch 14.95; coil 19.95; group 79", "11-pp binding constraint"],
    ["3 Chapter packs ×10", "9 each; ten-pack 69", "—"],
    ["4 Master deck (113 slides)", "39", "—"],
    ["5 Chapter presentations ×10", "5 each", "in packs"],
    ["6 Poster collection", "digital 15; set 129+ship; single 16.95; framed 44.95", "Gelato A3 (unit ⬜ dashboard-gated)"],
    ["7 Rod/Ark epilogue", "digital 24; poster 16.95", "—"],
    ["8 Complete bundle", "99 (≈49% off ≈195 separate)", "bundle arithmetic"],
    ["9 Institutional", "church 299/yr or 749 perp.; college 499/yr or 1,249 perp.", "T1–T4 tiers"],
]))
H.append("<h3>Cost sensitivity (master paperback)</h3>")
H.append(table([
    ["Scenario", "Unit cost", "Margin @24.95", "Margin @26.95"],
    ["Ingram A4 premium 24 pp", "5.27", "19.68 (79%)", "21.68 (80%)"],
    ["KDP same spec", "6.42", "18.53 (74%)", "20.53 (76%)"],
    ["Shipping / handling", "⬜ calculator-gated", "—", "—"],
]))

H.append("<h2>6. Commerce recommendation (m12-04)</h2>")
H.append(md_html(rec_block))

H.append("<h2>7. Print-on-demand pilot (m12-05)</h2>")
H.append(md_html(m05[m05.index("## Recommended first edition"):m05.index("## Production specification deltas")]))

H.append("<h2>8. Documentary pilot — storyboard, music brief, review checklist (m12-06)</h2>")
H.append("<p>Silent animatic cut-down built from approved artwork only: <code>pilot-animatic-cutdown.mp4</code> (no music embedded — the brief below is commissioning direction only, nothing cleared).</p>")
H.append(md_html(pilot_story))
H.append("<h3>Original music direction (brief only)</h3>")
H.append(md_html(music_brief))
H.append("<h3>Authorial review checklist (connectives + artwork requests)</h3>")
H.append(md_html(checklist))

H.append("<h2>9. Multimedia decisions D1–D14</h2>")
H.append(table([["#", "Decision required"] ] + [[d, t] for d, t in D_DECISIONS]))

H.append("<h2>10. Ministry &amp; institutional licence proposals (m11-07)</h2>")
H.append(table([["Tier", "Audience", "Proposed AUD"]] + [[t, a, p] for t, a, p in TIERS]))
H.append("<p>Free tier remains the complete teaching experience (10 chapters, explorers, Psalm 110 epilogue, gallery, search, pathways) — meaningful in its own right, never a teaser.</p>")

H.append("<h2>11. Security remediation (m12-07)</h2>")
H.append(md_html(m07[m07.index("## 4. Historical exposure assessment"):m07.index("## 5. Activation runbook")]))
H.append("<p>Phase 1 dual-read implemented on branch (not deployed); Phase 2 rehearsed in isolation with verified evidence; inventory reconfirmed 0 rows. Activation requires your authorisation per phase.</p>")

H.append("<h2>12. Single final decision register (M12 + M12R consolidated)</h2>")
REGISTER = (
    [("A1", "M10-A production GO; v2.1 deployed then SEALED", "APPROVED / RECORDED")] +
    [(f"A{i+2}", a, "APPROVED / RECORDED") for i, a in enumerate(APPROVED)] +
    [("B1", "Overall strategy: free education, premium publishing, navy-and-gold brand, institutional ministry, multimedia (M12R baseline)", "APPROVED IN PRINCIPLE (M12R)"),
     ("B2", "IngramSpark as preferred POD pilot candidate (M12R R5)", "APPROVED IN PRINCIPLE (M12R)"),
     ("B3", "Stripe Checkout as preferred commerce architecture for further evaluation (M12R R8)", "APPROVED IN PRINCIPLE (M12R)"),
     ("B4", "Complete free learning experience as intended direction (M12R R4)", "APPROVED IN PRINCIPLE (M12R)"),
     ("B5", "Prologue + ten-chapter + Psalm 110 culmination structure; ~11-min pilot before full documentary (M12R R6)", "APPROVED IN PRINCIPLE (M12R)")] +
    [("C1", "Corrected cover set + contact sheet (aspect-preserving, approved artwork)", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C2", "Derived print edition + optimised A3 posters (M12R-R2)", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C3", "Pricing/catalogue retained provisional incl. A$99 bundle; reconciliation figures (M12R-R3)", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C4", "T1–T4 licence terms draft (M12R-R4) — review before adoption", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C5", "Eight owner-proposed revised narration lines (M12R-R6 §1) — final authorial acceptance", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C6", "Remaining 8 draft connectives incl. SF-17 hook (M12R-R6 §2)", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C7", "Musical identity + composer-ready cue sheet (M12R-R7) — composer/creative-director acceptance", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C8", "POD pilot spend: ISBN block AUD 143 + physical proof at cost (authorisation)", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C9", "Tax-agent consultation booking (m12-04 §4 condition)", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C10", "ENCRYPTION_KEY sequencing: set key + deploy Phase 1 dual-read before first connector write", "PROPOSED — AWAITING ACCEPTANCE"),
     ("C11", "Silent animatic cut-down accepted as pilot visualisation", "PROPOSED — AWAITING ACCEPTANCE")] +
    [("D1", "Cambridge UP written permission (gates all sale; conditions apply to free distribution too)", "PENDING EXTERNAL")] +
    [(f"D{i+2}", p, "PENDING / AUTHORISATION REQUIRED") for i, p in enumerate(PENDING[1:])])
H.append(table([["#", "Item", "Status"]] + [list(r) for r in REGISTER]))
H.append("<p>Acceptance of any C-item is authorial/commercial acceptance only — publication, launch, spend and correspondence each remain separate instruments.</p>")

H.append("<h2>13. Explicit public-launch gates (unchanged)</h2>")
H.append("<ol><li>Cambridge written permission received &amp; recorded; quotation conditions per territory.</li><li>M10-B roadmap Phase 0/1 complete.</li><li>Per-surface publicationEligible flips — separate written authorisations.</li><li>ATLAS_PUBLIC_LAUNCH=true with monitoring gates updated in the same change.</li><li>Commerce: provider account + keys under your control; live webhook secrets; authorised Store migration.</li><li>Full verification green on RC + PR + CI + explicit GO.</li></ol>")

H.append("<h2>14. M12R refinements R1–R8 (full documents in docs/biblical-atlas/m12r/)</h2>")
M12R = M12.replace("/m12", "/m12r")
r2 = open(f"{M12R}/m12r-r2-print-production.md").read()
r3 = open(f"{M12R}/m12r-r3-commercial-reconciliation.md").read()
r4 = open(f"{M12R}/m12r-r4-institutional-licence-terms.md").read()
r6 = open(f"{M12R}/m12r-r6-narration-refinement.md").read()
r7 = open(f"{M12R}/m12r-r7-score-cue-sheet.md").read()
r8 = open(f"{M12R}/m12r-r8-commerce-security.md").read()
H.append("<h3>R2 — print production</h3>")
H.append(md_html(r2[r2.index("## 1. Derived master manuscript"):r2.index("## 4. Retained originals")]))
H.append("<h3>R3 — commercial reconciliation</h3>")
H.append(md_html(r3[r3.index("## 1. Exact non-duplicated"):r3.index("## 6. Verification register")]))
H.append("<h3>R4 — institutional licence terms (draft, not adopted)</h3>")
H.append(md_html(r4[r4.index("## 1. Tier ladder"):r4.index("## 3. Proposed licence terms")]))
H.append(md_html(r4[r4.index("## 4. Benefit summary"):r4.index("## 5. Cost/benefit")]))
H.append("<h3>R5 — POD pilot reconfirmation</h3>")
H.append(md_html(r2[r2.index("## 3. Provider-specific print files"):r2.index("## 4. Retained originals")]))
H.append("<h3>R6 — narration refinement (owner-proposed lines + remaining connectives)</h3>")
H.append(md_html(r6[r6.index("## 1. Owner-proposed"):r6.index("## 3. Reconciliation")]))
H.append("<h3>R7 — musical identity and cue sheet (proposals for the composer/creative director)</h3>")
H.append(md_html(r7[r7.index("## 1. The seven themes"):r7.index("## 2. Musical identity")]))
H.append(md_html(r7[r7.index("## 4. Cue sheet"):r7.index("## 5. Narration timing")]))
H.append("<h3>R8 — commerce and security acceptance readiness</h3>")
H.append(md_html(r8[r8.index("## 1. Outstanding"):r8.index("## 2. Credential-encryption")]))

H.append("""<div class="sign"><h3>Owner review — signature block</h3>
<p>Acceptance of evidence and item approvals recorded here are <b>not</b> publication or launch authorisation. Each launch gate remains a separate instrument.</p>
<p>David George: ______________________  Date: ____________  Items approved (numbers): ____________</p></div>""")
H.append("<p><i>Generated by scripts/atlas/m12_build_package.py from committed artifacts. Soli Deo Gloria.</i></p>")
H.append("</div></body></html>")

out = f"{M12}/m12-owner-review-package.html"
open(out, "w").write("\n".join(H))
print(out, os.path.getsize(out), "bytes")
