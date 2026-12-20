#!/usr/bin/env python3
"""EV-ATLAS-FINAL-001 M09 §2 — build the consolidated human acceptance package.

ONE self-contained high-contrast HTML dossier so authorial decisions need no
repository navigation: all 14 theological review areas (full generated packs,
verbatim text), Batch 1 exact passages, every pending proposal, before/after
ledgers, actual artwork requiring approval (embedded images), remaining
artwork dependencies, permissions facts (incl. quoted-verse evidence when
present), release-scope options, walkthrough instructions, verification
summary. Decision blocks are explicit and empty — approvals are recorded only
from David George's words.

Re-runnable: sections whose evidence files do not exist yet (quoted verses,
baseline comparison) are marked PENDING and filled on the next run.

Usage: <resgen-venv-python> scripts/atlas/build_m09_package.py
Output: docs/biblical-atlas/m09-acceptance-package.html
"""

import base64
import json
import sys
from pathlib import Path

import markdown

REPO = Path(__file__).resolve().parents[2]
DOCS = REPO / "docs" / "biblical-atlas"
PACK = DOCS / "review-pack"
ART = REPO / "content" / "biblical-atlas" / "artwork"
OUT = DOCS / "m09-acceptance-package.html"

CSS = """
:root { color-scheme: light; }
body { background:#ffffff; color:#111418; font:17px/1.55 Georgia,'Times New Roman',serif;
       max-width:1000px; margin:0 auto; padding:24px 28px 80px; }
h1 { font-size:30px; color:#0d1b3e; border-bottom:4px solid #0d1b3e; padding-bottom:8px; }
h2 { font-size:24px; color:#0d1b3e; border-bottom:2px solid #b99a2f; padding-bottom:5px; margin-top:44px; }
h3 { font-size:20px; color:#14244f; margin-top:30px; }
h4 { font-size:17px; color:#14244f; }
table { border-collapse:collapse; width:100%; margin:14px 0; font-size:15px; }
th { background:#0d1b3e; color:#ffffff; text-align:left; padding:8px 10px; }
td { border:1px solid #444c5a; padding:7px 10px; vertical-align:top; }
tr:nth-child(even) td { background:#f2f3f6; }
code, pre { font-family:Consolas,monospace; font-size:14px; background:#f2f3f6; }
pre { padding:10px; overflow-x:auto; border:1px solid #444c5a; white-space:pre-wrap; }
blockquote { border-left:5px solid #b99a2f; margin:12px 0; padding:6px 16px; background:#fbf8ee; color:#111418; }
img.plate { max-width:100%; height:auto; border:2px solid #0d1b3e; margin:10px 0; }
.decision { border:3px solid #0d1b3e; background:#fbf8ee; padding:14px 18px; margin:22px 0; }
.decision strong { color:#0d1b3e; }
.pending { border:2px dashed #8a2f2f; background:#fdf3f3; color:#5c1f1f; padding:10px 14px; font-weight:bold; }
.hold { background:#5c1f1f; color:#ffffff; padding:10px 16px; font-weight:bold; letter-spacing:0.4px; }
.toc a { color:#0d1b3e; text-decoration:underline; }
.figcap { font-size:14px; color:#333a46; margin-top:-4px; }
@media print { body { max-width:none; } h2 { page-break-before:always; } }
"""

DECISION_HTML = """
<div class="decision" id="{anchor}-decision">
<strong>DECISION — {label}:</strong><br>
☐ Approve as presented &nbsp;&nbsp; ☐ Approve with corrections (list below) &nbsp;&nbsp; ☐ Hold / Reject (reason below)<br><br>
Corrections / comments: _______________________________________________________________<br><br>
Reviewer: David George &nbsp;&nbsp; Signature: ______________________ &nbsp;&nbsp; Date: ______________
</div>
"""


def img_b64(path: Path, mime: str) -> str:
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


def md_html(path: Path) -> str:
    if not path.exists():
        return f'<p class="pending">PENDING — evidence file not yet generated: {path.name}</p>'
    return markdown.markdown(
        path.read_text(encoding="utf-8"),
        extensions=["tables", "fenced_code", "sane_lists"],
    )


def figure(path: Path, caption: str, thumb: bool = False) -> str:
    mime = "image/png" if path.suffix == ".png" else "image/jpeg"
    p = path
    note = ""
    if thumb:
        note = " (review thumbnail — full-resolution original preserved in the repository artwork register)"
    return (f'<figure><img class="plate" src="{img_b64(p, mime)}" alt="{caption}">'
            f'<figcaption class="figcap">{caption}{note}</figcaption></figure>')


def decision(anchor: str, label: str) -> str:
    return DECISION_HTML.format(anchor=anchor, label=label)


def main() -> int:
    parts: list[str] = []
    add = parts.append

    # ---------- Cover ----------
    tag_sha = "94e0c6a2"
    add(f"""
<h1>EV-ATLAS-FINAL-001 — M09 Consolidated Authorial Acceptance Package</h1>
<p class="hold">PRODUCTION HOLD — nothing in this package is released, merged or deployed.
All approvals are recorded only from the explicit words of David George.</p>
<p><strong>Candidate:</strong> <code>v2.1-ev-atlas-rc1</code> @ <code>{tag_sha}</code> ·
<strong>Prepared for:</strong> David George (authorial reviewer) ·
<strong>Prepared:</strong> 2026-12-18 · <strong>Repo:</strong> echoes-visions-nextjs-cta-ev-atlas-01,
branch <code>hermes/ev-atlas-06r-batch-01-corrections</code></p>
<h3>How to use this document</h3>
<p>Every section below contains the complete decision material — verbatim teaching text, exact
before/after wording, foundational Scriptures, the actual artwork images, and an empty decision
block. No repository navigation or source-code inspection is required. Work top to bottom or jump
via the contents list; sign each decision block (or reply in chat quoting the section id, e.g.
“A3 — APPROVE”, “E2 — corrections: …”). The consolidated decision summary is Section K.</p>
<h2 class="toc">Contents</h2>
<ol class="toc">
<li><a href="#a">A — Executive summary &amp; milestone dispositions</a></li>
<li><a href="#b">B — Batch 1 (TR-01, TR-02): exact final passages for confirmation</a></li>
<li><a href="#c">C — The fourteen theological review areas (full packs)</a></li>
<li><a href="#d">D — Applied objective corrections: before &amp; after (M02 ledger)</a></li>
<li><a href="#e">E — Artwork: approved master, mandatory corrections, decisions</a></li>
<li><a href="#f">F — Scripture permissions: mentions vs quoted verses; Cambridge UP request</a></li>
<li><a href="#g">G — Release-scope options (Option A recommended)</a></li>
<li><a href="#h">H — Authenticated walkthrough instructions (M06)</a></li>
<li><a href="#i">I — Engineering verification summary (M08 + baseline reproduction)</a></li>
<li><a href="#j">J — Regenerated master collection v1 (FINAL-002 §4) — accept?</a></li>
<li><a href="#k">K — Decision summary sheet</a></li>
<li><a href="#m10">L — M10 recommendation (evidence-backed GO/HOLD)</a></li>
</ol>
""")

    # ---------- A: executive ----------
    add('<h2 id="a">A — Executive summary &amp; milestone dispositions</h2>')
    add("""<h3>A.0 — Current resolved state (FINAL-005 reconciliation, 2026-12-20/21)</h3>
<p><em>Historical findings below are preserved verbatim; this board states what has since resolved.</em></p>
<table><thead><tr><th>Historical finding</th><th>Current state</th></tr></thead><tbody>
<tr><td>C.1–C.12 area texts awaiting acceptance</td><td><strong>CONFIRMED (FINAL-005 §1)</strong> subject to the shared Hebrews 7:22 wording, now corrected everywhere to “Christ is the Surety of the better covenant” + regression pin</td></tr>
<tr><td>E.5 front matter pending acceptance</td><td><strong>ACCEPTED (FINAL-005 §2)</strong> on the documented full-resolution inspection (PASS)</td></tr>
<tr><td>E.9 four deviations awaiting judgement</td><td><strong>Plates 02/05/07 ACCEPTED (FINAL-005 §3)</strong>; plate 06 superseded by <strong>v3</strong> (verbatim-KJV quotation verified); residual opening-clause omission recorded for judgement — exact wording record: <code>e9-deviation-verification.md</code> (section E.10)</td></tr>
<tr><td>94-slide deck vs approved 108-slide original</td><td><strong>RECONCILED:</strong> 113 slides — discuss/life slides + foundational readings + original visual design restored; single remaining textual divergence is the authorised TR-03 rewrite (section J)</td></tr>
<tr><td>F.1 epilogue proportions indeterminate (bounds)</td><td><strong>EXACTLY MEASURED, then RESOLVED BY AUTHORIAL DECISION (FINAL-008):</strong> hybrid publishing model authorised (free online education + paid premium publications) → written CUP permission required regardless of quantity; consolidated worldwide application covering both use classes is COMPLETE-DRAFT, NOT sent (section F.1/F.2); Psalm 110:1–7 exposition preserved complete — never diluted</td></tr>
<tr><td>J collection acceptance</td><td><strong>CONDITIONALLY ACCEPTED (FINAL-006 §3)</strong> — closes with the walkthrough + permissions gates</td></tr>
<tr><td>Plate 06 residual opening-clause omission</td><td><strong>RESOLVED (FINAL-006 §1):</strong> v3 accepted as the final edition incl. the accurate partial quotation; no v4 required; register entry closed — verified</td></tr>
<tr><td>Production HOLD</td><td><strong>IN FORCE</strong> until permissions + walkthrough gates resolve and separate M10 authorisation — consolidated in <code>m10-decision-report.md</code> (section L)</td></tr>
</tbody></table>""")
    add(md_html(DOCS / "consolidated-authorial-review.md"))
    add(decision("a", "A — Consolidated review dossier (status board & area summaries)"))

    # ---------- B: batch 1 ----------
    add('<h2 id="b">B — Batch 1 (TR-01, TR-02): exact final passages</h2>')
    add("<p>Batch 1 corrections were implemented under AUTH-001/002 and await your <em>final confirmation</em>. "
        "Full generated packs (verbatim teaching text, checksums, flags, Scriptures) follow; the before/after "
        "reconciliation is included first.</p>")
    add("<h3>B.1 — Batch 1 before/after reconciliation</h3>")
    add(md_html(PACK / "batch-1-reconciliation.md"))
    add("<h3>B.2 — TR-01 The Promised Seed (full pack)</h3>")
    add(md_html(PACK / "TR-01-the-promised-seed.md"))
    add(decision("b1", "B.2 TR-01 The Promised Seed — final confirmation"))
    add("<h3>B.3 — TR-02 Matthew and Luke Genealogies (full pack)</h3>")
    add(md_html(PACK / "TR-02-matthew-and-luke-genealogies.md"))
    add(decision("b2", "B.3 TR-02 Genealogies — final confirmation"))

    # ---------- C: 14 areas ----------
    add('<h2 id="c">C — The fourteen theological review areas</h2>')
    trs = [
        ("TR-03-the-incarnation-and-prepared-body.md", "TR-03 The Incarnation and Prepared Body"),
        ("TR-04-the-five-principal-covenants.md", "TR-04 The Five Principal Covenants"),
        ("TR-05-former-sacrifices-and-christ-s-perfect-sacrifice.md", "TR-05 Former Sacrifices and Christ's Perfect Sacrifice"),
        ("TR-06-christ-s-everlasting-priesthood.md", "TR-06 Christ's Everlasting Priesthood"),
        ("TR-07-the-promise-and-oath.md", "TR-07 The Promise and the Oath"),
        ("TR-08-the-anchor-within-the-heavenly-veil.md", "TR-08 The Anchor Within the Heavenly Veil"),
        ("TR-09-the-dwelling-of-god.md", "TR-09 The Dwelling of God"),
        ("TR-10-the-ark-of-salvation.md", "TR-10 The Ark of Salvation"),
        ("TR-11-god-s-unchanging-sovereignty.md", "TR-11 God's Unchanging Sovereignty"),
        ("TR-12-present-and-future-kingdom-realities.md", "TR-12 Present and Future Kingdom Realities"),
        ("TR-13-paradise-restored.md", "TR-13 Paradise Restored"),
        ("TR-14-the-rod-of-his-strength-epilogue.md", "TR-14 The Rod of His Strength (Epilogue)"),
    ]
    for i, (fn, title) in enumerate(trs, 3):
        anchor = f"c{i}"
        add(f"<h3 id=\"{anchor}\">C.{i-2} — {title} (full pack)</h3>")
        add(md_html(PACK / fn))
        add(decision(anchor, title))

    # ---------- D: ledger ----------
    add('<h2 id="d">D — Applied objective corrections: before &amp; after</h2>')
    add("<p>Every M02 objective correction (quotation accuracy, citation scope, restored KJV words) with exact "
        "before/after wording, plus the cumulative deferred-to-reviewer list. These corrections are applied in the "
        "candidate; substantive refinements remain PROPOSED — PENDING REVIEW and are <strong>not</strong> represented as final.</p>")
    add(md_html(DOCS / "cross-resource-reconciliation.md"))
    add(decision("d", "D — M02 objective-corrections ledger (ratification)"))

    # ---------- E: artwork ----------
    add('<h2 id="e">E — Artwork: approved master, mandatory corrections, decisions</h2>')
    add("<h3>E.1 — R8 approved master (record; no action required)</h3>")
    add("<p>Approved by David George 2026-12-18 and integrated unchanged: gallery plate 11, epilogue explorer, "
        "embedded in the R10–R13 candidate documents. sha256 <code>1d58439bd3919e1be524237d946be73f297bca4c922660dca88c986f8138cdd6</code>.</p>")
    add(figure(ART / "thumb_epilogue-panorama-rod-dove_v1.jpg",
               "The Rod of His Strength and the Ark of Salvation — approved master (R8)", thumb=True))
    add("<h3>E.2 — MANDATORY: Plate 02 corrected edition (chromosome panel)</h3>")
    add("<p>Original artwork below; correction specification after it. The corrected edition must arrive as a NEW "
        "file — the original is preserved unchanged.</p>")
    add(figure(ART / "image12.jpg", "Plate 02 original — The Promised Seed (chromosome panel; unlabelled maternal line; 9-person milestone row vs approved 11)"))
    add(md_html(PACK / "plate-02-correction-spec.md"))
    add(decision("e2", "E.2 Plate 02 correction specification (approve spec / amend)"))
    add("<h3>E.3 — MANDATORY: Plate 06 corrected edition (heading + missing reference)</h3>")
    add(figure(ART / "image16.jpg", "Plate 06 original — The Dwelling of God (heading reads \u201cGod's Permanent Dwelling in Israel\u201d; no 1 Kings 8:27 reference)"))
    add("<h3>E.4 — Consolidated correction specifications (plates 02 + 06)</h3>")
    add(md_html(PACK / "artwork-correction-specs.md"))
    add(decision("e4", "E.4 Plate 06 correction specification (approve spec / amend)"))
    add("<h3>E.5 — Front-matter proof decision</h3>")
    add("<p><strong>Agent full-resolution inspection (2026-12-19): PASS</strong> — zero spelling errors, zero invalid "
        "references across the 16 panels, five-covenant box, seven-theme table (30+ references transcribed and "
        "range-verified), takeaways and footer bands; lettering sharp at full resolution. Five covenants shown — "
        "consistent with the TR-04 decision. <strong>Your approval is still required (E.5 retained pending your "
        "acceptance).</strong></p>")
    add(figure(ART / "thumb_image1.jpg", "Front-matter proof — original timeline artwork (image1.png, full resolution preserved)", thumb=True))
    add(figure(ART / "thumb_image2.jpg", "Atlas plate 01 — The Master Timeline (image2.png, full resolution preserved)", thumb=True))
    add("<p>Decision required: accept the front-matter proof as-is, or specify corrections.</p>")
    add(decision("e5", "E.5 Front-matter proof"))
    add("<h3>E.6 — OPTIONAL creative enhancements (not release dependencies)</h3>")
    add("<p><strong>Classification per FINAL-002 §3 (2026-12-19):</strong> SUBSTANTIVE (resolve before public "
        "distribution — corrected editions as new files): plates 02, 06 (specs approved), 03 (six-covenant panel vs "
        "approved five), 05 (chain through the veil opening), 07 (missing “illustrative” label). PURELY AESTHETIC "
        "(deferred, not release dependencies): plate 10 lettering polish, R9 alternative cinematic renditions "
        "(the approved R8 master is not deferred), stylistic refresh of plates 04/08/09. The thumbnails below are the "
        "deferred/aesthetic items; the substantive items' originals and specs are in E.2–E.4 and the intake manifest.</p>")
    add(figure(ART / "thumb_image13.jpg", "Plate 03 — The Covenants of God (SUBSTANTIVE: six-covenant panel incl. Edenic vs approved five + Eden context; corrected edition required before distribution)", thumb=True))
    add(figure(ART / "thumb_image15.jpg", "Plate 05 — The Priesthood (SUBSTANTIVE: chain passes through the veil opening; lettering “High Priest” only; corrected edition required before distribution)", thumb=True))
    add(figure(ART / "thumb_image17.jpg", "Plate 07 — Salvation (SUBSTANTIVE: add explicit “illustrative” label; corrected edition required before distribution)", thumb=True))
    add(figure(ART / "thumb_image20.jpg", "Plate 10 — Jesus Christ, The Centre (AESTHETIC deferred: conditional lettering polish only)", thumb=True))
    add(decision("e6", "E.6 Optional artwork variants (accept as optional / designate mandatory / order variants)"))
    add("<h3>E.7 — Remaining artwork dependencies (intake manifest)</h3>")
    add(md_html(DOCS / "asset-intake-manifest.md"))
    add("<h3>E.8 — Full inspection record &amp; five-state board</h3>")
    add(md_html(PACK / "artwork-agent-inspection.md"))
    add("<h3>E.9 — Consolidated artwork judgement items (ONE review, per your intake authorisation §3)</h3>")
    add("""<p>All five corrected editions were agent-inspected at full resolution against the approved
specifications and intaken under governance (checksums in the intake record above; originals and the R8 master
preserved unchanged). <strong>Substantive items requiring your authorial judgement — nothing else is outstanding:</strong></p>
<ol>
<li><strong>Plate 02 (image12_v2):</strong> the Luke-maternal-line note reads “a traditional interpretation, not explicit
Scripture” — the spec sentence (“Luke nowhere names Mary as Heli’s daughter nor uses ‘son-in-law’”) is shortened.
Substance preserved; accept shortened wording or request the full sentence in a v3?</li>
<li><strong>Plate 05 (image15_v2):</strong> the chain is drawn reaching outward through the veil opening; the anchor itself
is unambiguously within the veil and captioned “The Anchor Within the Veil (Hebrews 6:19–20)”. Accept as the
hope-connection reaching outward, or require full chain containment?</li>
<li><strong>Plate 06 (image16_v2):</strong> 1 Kings 8:27 is quoted from the negation (“Heaven and the heaven of heavens
cannot contain thee”) — the opening clause (“But will God indeed dwell on the earth?”) is omitted. Accept, or
require the fuller quotation in a v3?</li>
<li><strong>Plate 07 (image17_v2):</strong> cosmetic only — the single chain meets the anchor’s lower shank rather than the
top ring (disclosed in the supplier manifest; no doctrinal effect). Accept as artistic licence?</li>
</ol>
<p><strong>E.5 front matter:</strong> the full-resolution inspection is complete (PASS — zero spelling/reference errors;
five covenants per TR-04). Acceptance is ready for your signature below.</p>""")
    add(decision("e9", "E.9 Consolidated artwork judgement items (accept all four as delivered / specify v3 corrections)"))
    add("<h3>E.10 — Exact deviation wording vs approved specifications (FINAL-005 §2 record)</h3>")
    add(md_html(DOCS / "e9-deviation-verification.md"))

    # ---------- F: permissions ----------
    add('<h2 id="f">F — Scripture permissions: mentions vs quoted verses</h2>')
    add("<p><strong>Correction of a material conflation:</strong> the previously reported 1,375 figure counts "
        "<em>reference mentions</em> (each occurrence of a citation like “John 3:16”), <strong>not</strong> quoted "
        "verses. The audit below counts, per publication: mentions, distinct verses cited, verses quoted in full "
        "(entire normalized KJV text present) and verses quoted substantially (≥12 consecutive KJV words).</p>"
        "<p><strong>Finding (decision-relevant, extended audit):</strong> the registered works are citation-dense but "
        "quotation-poor — in the 13 registered resources only <strong>2 verses are quoted in full or substantially</strong> "
        "(Psalms 115:1 and Romans 11:36, both in the master book; partial 6–11-word phrases: master book 12, teaching "
        "series deck 11, workbook 2, everything else ≤2). The <strong>regenerated epilogue candidate documents quote more</strong> "
        "(study/manuscript: 5 full + 6 substantial + 24 partial each) and the artwork lettering quotes essentially nothing "
        "(1 partial). Across everything, <strong>47 distinct verses at any tier</strong>. Per-work quoted proportions "
        "(FINAL-002 §5 metric, lower–upper bounds): all thirteen registered works ≤ 5.7% — comfortably within the "
        "Cambridge UP no-permission guidelines (≤500 quoted verses, &lt;25% of each work, acknowledgement included); "
        "the <strong>four epilogue candidate documents straddle the 25% line between bounds</strong> (≈12–13% lower, "
        "≈30–37% upper) — an indeterminate zone flagged below. The earlier “workbook likely exceeds 25%” reading "
        "stands withdrawn (its actual bounds: 0.6–2.1%). ")
    add("""<h3>F.2 — Exact word-level measurements of the FINAL publications (2026-12-21)</h3>
<p><em>Supersedes the bound-based indeterminate zone above (historical).</em> Method: greedy longest-run exact
match of document words against KJV verse word sequences (≥5 words, runs never cross a verse boundary);
proportion = exact quoted words ÷ document words. Evidence: <code>review-pack/exact-quotation-measurements.json</code>.</p>
<table><thead><tr><th>Final publication</th><th>Quoted words / document words</th><th>Exact proportion</th><th>25% guideline</th></tr></thead><tbody>""")
    em = PACK / "exact-quotation-measurements.json"
    if em.exists():
        for r in json.loads(em.read_text())["results"]:
            over = r["exactProportionPct"] > 25
            add(f"<tr><td>{r['work']}</td><td>{r['exactQuotedWords']:,} / {r['docWords']:,}</td>"
                f"<td><strong>{r['exactProportionPct']}%</strong></td>"
                f"<td>{'EXCEEDS — F.1 resolution required' if over else 'within'}</td></tr>")
    add("""</tbody></table>
<p>The two exceeding documents are the short Psalm 110 exposition publications; their verbatim quotation of
Psalm 110:1–7 is authorially mandated (FINAL-002 §1 TR-14) and <strong>preserved in full</strong>. No permission is
assumed or inferred; the CUP draft (F.1) is refreshed with these figures and remains unauthorised for sending.</p>""")
    add("<p><strong>F.1 status (FINAL-008, 2026-12-21):</strong> David George authorised the <strong>hybrid publishing "
        "model</strong> — free online biblical education alongside paid premium publications. Under the live-verified CUP "
        "conditions, paid distribution is commercial reproduction → <strong>written permission is required regardless of "
        "quantity</strong>; the allowance/guideline route no longer governs. The consolidated worldwide application "
        "(both use classes, all formats, exact per-work percentages, 63-verse union, the two quotation-dense Psalm 110 "
        "epilogue publications named explicitly, KJV source statement, acknowledgement/copyright-notice matrix) is "
        "<strong>COMPLETE-DRAFT below — NOT sent</strong>. Outstanding, in ONE final confirmation from David: free/paid "
        "allocation, print runs, retail prices, distribution estimates, business contact details, submission "
        "authorisation. Nothing is invented; no paid UK distribution before CUP's written approval; the Psalm 110:1–7 "
        "exposition is never diluted to meet a percentage.</p>")
    qv = PACK / "quoted-verse-evidence.json"
    if qv.exists():
        data = json.loads(qv.read_text())
        rows = "".join(
            f"<tr><td>{r['file']}</td><td>{r['mentions']}</td><td>{r['distinctVerses']}</td>"
            f"<td>{r['quotedFullVerses']}</td><td>{r['quotedSubstantialVerses']}</td>"
            f"<td>{r.get('quotedPartialVerses', 0)}</td>"
            f"<td>{'—' if r.get('quotedProportionPct') is None else str(r.get('quotedProportionLowerBoundPct')) + '–' + str(r['quotedProportionPct']) + '%'}</td></tr>"
            for r in data["results"])
        t = data["totals"]
        over25 = [r["file"] for r in data["results"]
                  if r.get("quotedProportionLowerBoundPct") is not None and r["quotedProportionLowerBoundPct"] >= 25]
        straddle = [r["file"] for r in data["results"]
                    if r.get("quotedProportionLowerBoundPct") is not None
                    and r["quotedProportionLowerBoundPct"] < 25 <= (r.get("quotedProportionPct") or 0)]
        over_note = ("<p class=\"pending\">25%-GUIDELINE EXCEEDED even at the conservative lower bound: "
                     + ", ".join(f"<code>{f}</code>" for f in over25) + ".</p>") if over25 else ""
        straddle_note = ("<p class=\"pending\">25%-GUIDELINE INDETERMINATE ZONE: for "
                         + ", ".join(f"<code>{f}</code>" for f in straddle)
                         + " the true quoted proportion lies between the bounds and the 25% line falls inside that "
                         "range (lower bound counts only matched windows; upper bound counts whole verses). These are "
                         "DRAFT candidates — per FINAL-002 §5 permission must NOT be inferred from counts: options at "
                         "the §8 coordinated regeneration are exact per-work measurement of the final texts, reduced "
                         "quotation density, expanded own teaching text, written permission, or UK-distribution "
                         "exclusion. Flagged for the F.1 decision.</p>") if straddle else ""
        add(f"""
<table><thead><tr><th>Publication</th><th>Mentions</th><th>Distinct verses cited</th>
<th>Quoted in full</th><th>Quoted substantially (≥12 words)</th><th>Quoted partially (6–11 words)</th>
<th>Quoted proportion of the work (lower–upper bound)</th></tr></thead>
<tbody>{rows}</tbody></table>
{over_note}{straddle_note}
<p><strong>Totals:</strong> {t['mentions']} mentions · {t['distinctVerses']} distinct verses cited ·
{t['quotedFull']} quoted in full · {t['quotedSubstantial']} quoted substantially ·
{t.get('quotedPartial', 0)} quoted partially ·
<strong>{t['distinctQuotedVersesAllPublications']} distinct quoted verses (any tier) across all publications.</strong>
Proportion = KJV words quoted ÷ that work's total words (the CUP 25%-of-own-work metric, per publication — FINAL-002 §5);
upper bound counts whole verses for every match, lower bound counts only the matched windows (full verse / 12 / 6 words).
Scope includes the regenerated epilogue candidate documents (<code>candidates/…</code>), artwork lettering
transcriptions, and PPTX speaker notes. Method: {data['note']}</p>""")
    else:
        add('<p class="pending">PENDING — quoted-verse audit still running; this section fills on regeneration.</p>')
    add("<h3>F.1 — Cambridge University Press permission request (COMPLETE DRAFT — not sent)</h3>")
    add(md_html(DOCS / "cambridge-permission-request-DRAFT.md"))
    add(decision("f1", "F.1 Cambridge UP permission request (authorise sending / amend / withhold)"))

    # ---------- G: release scope ----------
    add('<h2 id="g">G — Release-scope options</h2>')
    add("<p><strong>Option A (recommended):</strong> complete Biblical Teaching Platform — atlas, explorers, "
        "epilogue, essential resources — with documentary production deferred to a separate media milestone. "
        "<strong>Documentary brief/script availability (§7):</strong> neither exists as a file yet — the deferral "
        "records <code>missing</code> honestly in the manifest; when the media milestone opens, its production "
        "materials will reference the approved R8 master artwork (per the R8 acceptance §3). "
        "The final scope decision is recorded only upon your explicit acceptance.</p>")
    add(md_html(DOCS / "release-scope-options.md"))
    add(decision("g", "G — Release scope (Option A / Option B / other)"))

    # ---------- H: walkthrough ----------
    add('<h2 id="h">H — Authenticated walkthrough (M06)</h2>')
    add("""<p><strong>Exact preview URL:</strong> <code>http://localhost:3111</code> (dev server running the
release-candidate tree; Windows browser reaches WSL via localhost). Sign in at
<code>http://localhost:3111/login</code> — credentials entered by you, privately, never via chat.</p>
<p><strong>Numbered session</strong> (full matrix and evidence fields below):</p>
<ol>
<li>Anonymous check: open <code>/biblical-atlas</code> logged out → expect redirect to <code>/login</code> (fail-closed).</li>
<li>Sign in as authorised editor → <code>/biblical-atlas</code> hub renders.</li>
<li>Gallery <code>/biblical-atlas/gallery</code>: 12 plates incl. plate 11 (approved R8 panorama, “Artwork: approved” badge); open the lightbox.</li>
<li>Epilogue explorer <code>/biblical-atlas/explore/rod-of-his-strength</code>: master illustration renders under “Master illustration”; chains lettering legible.</li>
<li>Two chapter pages (e.g. <code>/biblical-atlas/ev-atlas-05-…</code>, <code>…-10-…</code>): illustrations, diagrams, Scripture links.</li>
<li>Timeline + genealogies pages render.</li>
<li>Resources page: download one resource; verify its sha256 against the register (checksum proof).</li>
<li>Non-editor restriction: sign out, sign in as a non-editor account (if available) → atlas routes stay 307/404.</li>
<li>Responsive pass: 390 px, 768 px, 1440 px (DevTools device toolbar) on hub, gallery, epilogue.</li>
<li>Theme pass: light + dark on the same three pages.</li>
<li>Accessibility: keyboard-only navigation of gallery lightbox and explorer disclosures; screen-reader spot check of alt text.</li>
<li>Record results in the sign-off fields below.</li>
</ol>""")
    add(md_html(DOCS / "m06-authenticated-walkthrough.md"))
    add(decision("h", "H — M06 authenticated walkthrough outcome"))

    # ---------- I: verification ----------
    add('<h2 id="i">I — Engineering verification summary</h2>')
    add(md_html(DOCS / "release-candidate-report.md"))
    add("<h3>I.1 — Independent baseline reproduction (M09 §3)</h3>")
    cmp_file = DOCS / "m09-baseline-comparison.md"
    add(md_html(cmp_file))

    # ---------- J: regenerated collection ----------
    add('<h2 id="j">J — Regenerated master collection v1 (FINAL-002 §4 coordinated pass)</h2>')
    gen_manifest = REPO / "docs/biblical-atlas/regenerated-collection/v1/MANIFEST.json"
    if gen_manifest.exists():
        gm = json.loads(gen_manifest.read_text())
        fam = [
            ("1. Revised master manuscript — DOCX + PDF", ["master-manuscript-revised-v1.docx", "master-manuscript-revised-v1.pdf"]),
            ("2. Teaching workbook — DOCX + PDF", ["teaching-workbook-revised-v1.docx", "teaching-workbook-revised-v1.pdf"]),
            ("3. Ten chapter teaching posters", sorted(f for f in gm["files"] if f.startswith("posters/"))),
            ("4. Ten individual chapter presentations", sorted(f for f in gm["files"] if f.startswith("presentations/"))),
            ("5. Master presentation with speaker notes", ["master-presentation-revised-v1.pptx"]),
            ("6. Complete digital teaching atlas", ["digital-atlas-verification.md"]),
            ("7. Epilogue companion study + teaching manuscript", ["epilogue-companion-study-v1.docx", "epilogue-teaching-manuscript-v1.docx"]),
            ("8. Epilogue cinematic poster + dedicated presentation", ["epilogue-cinematic-poster-v1.pdf", "epilogue-presentation-v1.pptx"]),
            ("9. Integrated Scripture index", ["scripture-index-v1.md", "scripture-index-v1.json"]),
            ("10. Consolidated downloadable master collection", ["master-collection-v1.zip", "MANIFEST.json"]),
        ]
        add(f"<p>Single coordinated pass (one generator run over the verified in-app content dump, corrected "
            f"artwork v2 + approved R8 master embedded where applicable). Master presentation slides: "
            f"<strong>{gm.get('masterPresentationSlides')}</strong> (content-driven; the historical 108-slide count "
            f"belonged to the imported original deck — the regenerated deck carries every FINAL-002-refined "
            f"section with speaker notes). Distinct Scripture references indexed: "
            f"<strong>{gm.get('distinctScriptureReferences')}</strong>. Every file watermarked "
            f"“REGENERATED EDITION v1 — PENDING AUTHORIAL ACCEPTANCE”; the imported originals in "
            f"<code>content/biblical-atlas/resources/</code> are untouched.</p>")
        rows = []
        for label, files in fam:
            cells = "".join(
                f"<tr><td><code>{f}</code></td><td>{gm['files'][f]['bytes']:,}</td>"
                f"<td><code>{gm['files'][f]['sha256'][:16]}…</code></td></tr>"
                for f in files if f in gm["files"])
            rows.append(f"<tr><th colspan=\"3\">{label}</th></tr>{cells}")
        add("<table><thead><tr><th>File</th><th>Bytes</th><th>sha256 (full values in MANIFEST.json)</th></tr></thead>"
            "<tbody>" + "".join(rows) + "</tbody></table>")
        add("<p><strong>Post-regeneration permissions re-audit:</strong> the quoted-verse audit (Section F) covers "
            "regenerated documents; per-work proportions of the regenerated collection are reported there.</p>")
        add("<p><strong>Deck reconciliation vs the approved 108-slide original (FINAL-005 §5):</strong> the regenerated "
            "master presentation now carries <strong>113 slides</strong> in the original's visual design (navy/cream "
            "grounds, gold/teal bands, eyebrow + footer + page-number chrome, Aptos sizes) with the omitted teaching "
            "material restored — per-chapter foundational readings + opening notes, “Discuss and respond” question "
            "slides and the “Take the teaching into life” charge (verbatim original wording), plus speaker notes on "
            "every slide. Machine reconciliation (<code>compare_decks.py</code>, 4-gram coverage): "
            "<strong>107 of 108 original slides fully covered</strong>; the single residual divergence is slide 16 "
            "(“The promised and prepared body”), whose body was <em>authorially rewritten</em> under FINAL-002 §1 TR-03 "
            "(conception by the Holy Ghost / prepared body) — an approved replacement, not an omission. No filler "
            "slides were manufactured; the additional slides are the restored material plus the epilogue, which the "
            "original predates.</p>")
    else:
        add('<p class="pending">Regeneration not yet executed at package build time.</p>')
    add(decision("j", "J — Regenerated master collection v1 (accept / specify corrections)"))

    # ---------- K: decision summary ----------
    add('<h2 id="k">K — Decision summary sheet</h2>')
    add("""<table><thead><tr><th>Id</th><th>Decision</th><th>Section</th><th>Status / your disposition</th></tr></thead><tbody>
<tr><td>B.2</td><td>TR-01 final confirmation</td><td><a href="#b1">B.2</a></td><td><strong>DECIDED — CONFIRMED (FINAL-002)</strong></td></tr>
<tr><td>B.3</td><td>TR-02 final confirmation</td><td><a href="#b2">B.3</a></td><td><strong>DECIDED — CONFIRMED (FINAL-002)</strong></td></tr>
""" + "".join(
        f'<tr><td>C.{i-2}</td><td>{title} area decision</td><td><a href="#c{i}">C.{i-2}</a></td><td><strong>DECIDED — CONFIRMED (FINAL-005 §1)</strong>, subject to the shared Hebrews 7:22 wording (implemented + pinned)</td></tr>\n'
        for i, (_, title) in enumerate(trs, 3)) + """
<tr><td>D</td><td>Objective-corrections ledger ratification</td><td><a href="#d">D</a></td><td><strong>DECIDED — RATIFIED (FINAL-002)</strong></td></tr>
<tr><td>E.2</td><td>Plate 02 correction spec</td><td><a href="#e2">E.2</a></td><td><strong>DECIDED — APPROVED (FINAL-002); corrected edition intaken + inspected</strong></td></tr>
<tr><td>E.4</td><td>Plate 06 correction spec</td><td><a href="#e4">E.4</a></td><td><strong>DECIDED — APPROVED (FINAL-002); corrected edition intaken + inspected</strong></td></tr>
<tr><td>E.5</td><td>Front-matter proof</td><td><a href="#e5">E.5</a></td><td><strong>DECIDED — ACCEPTED (FINAL-005 §2)</strong> on the documented inspection</td></tr>
<tr><td>E.6</td><td>Substantive/aesthetic classification</td><td><a href="#e6">E.6</a></td><td><strong>DECIDED (FINAL-002 policy); classification recorded</strong></td></tr>
<tr><td>E.9</td><td>Consolidated artwork judgement items</td><td><a href="#e9">E.9</a></td><td><strong>RESOLVED (FINAL-005 §3 + FINAL-006 §1): plates 02/05/07 accepted; plate 06 v3 accepted AS FINAL (accurate partial quotation of 1 Kings 8:27; no v4)</strong> (E.10 wording record)</td></tr>
<tr><td>F.1</td><td>Cambridge UP permissions — HYBRID MODEL AUTHORISED (FINAL-008)</td><td><a href="#f1">F.1</a></td><td><strong>DECIDED — consolidated worldwide application COMPLETE-DRAFT, NOT sent;</strong> awaiting David's one final confirmation (allocation/prints/prices/estimates/contacts) + submission authorisation</td></tr>
<tr><td>G</td><td>Release scope</td><td><a href="#g">G</a></td><td><strong>DECIDED — OPTION A ADOPTED (FINAL-002)</strong></td></tr>
<tr><td>H</td><td>Walkthrough outcome</td><td><a href="#h">H</a></td><td>awaiting your credential session:&nbsp;</td></tr>
<tr><td>J</td><td>Regenerated master collection v1 — accept?</td><td><a href="#j">J</a></td><td><strong>CONDITIONALLY ACCEPTED (FINAL-006 §3)</strong> — closes with walkthrough + permissions gates</td></tr>
<tr><td>L</td><td>M10 GO/HOLD</td><td><a href="#m10">L</a></td><td>&nbsp;</td></tr>
</tbody></table>
<p class="hold">Soli Deo Gloria — To God Alone Be the Glory. Production HOLD remains until the M10 GO decision.</p>
""")

    # ---------- L: M10 recommendation ----------
    add('<h2 id="m10">L — M10 recommendation (evidence-backed)</h2>')
    add("""<p><strong>Recommendation: CONDITIONAL GO for M10</strong> (final publication integration), conditional on:
(a) the F.1 permissions gate under the authorised hybrid model — the consolidated worldwide CUP application is
COMPLETE-DRAFT; David's one final confirmation (free/paid allocation, print runs, prices, distribution estimates,
business contacts) + submission authorisation, then CUP's written approval before any paid UK distribution;
(b) your authenticated walkthrough (Section H, FINAL-005 §10 scope + FINAL-007 step A0);
(c) your J acceptance conditions closing (walkthrough + permissions);
(d) blockers B1–B12 dispositions current (B12 on production-grade CI).</p>
<p><strong>Evidence base (final release candidate, post-reconciliation):</strong> atlas suite 168/168 incl. the
Hebrews 7:22 shared-wording pin and the FINAL-007 navigation-integration pins · tsc 0 · eslint 0 · regenerated collection v1: 33 files, all manifest sha256
verified on disk, zip integrity clean · master presentation reconciled to the approved 108-slide original
(113 slides, 107/108 covered, single divergence = authorised TR-03 rewrite) · plate 06 v3 intaken under
governance with checksums; predecessors + R8 preserved (R8 re-verified unchanged) · exact word-level quotation
measurements on every final publication · integration rehearsal + fail-closed probes + storage refreshed at the
final candidate (Section I / m07 document) · production build against the final candidate (release-candidate
report addendum).</p>
<p><strong>Remaining human gates (not engineering) — narrowed by FINAL-010 §6 to:</strong> the consolidated visual
correction-sheet decision (closes B3; unblocks chapters 01/04/08/09/10), the hybrid product-allocation confirmation,
the five-item CUP confirmation + submission authorisation (and CUP's response), the in-session walkthrough items
(B/B2/C/D/E), and the single M10 GO. F.1 resolved by exact measurements; J conditional acceptance recorded; plate 06
residual judgement closed by FINAL-006 §1. Production integration, deployment, provisioning and any external
correspondence remain unexecuted pending your explicit authorisation.</p>""")
    add(decision("m10", "L — M10 (GO conditional on the above / HOLD)"))
    add("<h3>L.1 — Consolidated M10 decision report (FINAL-010 closure)</h3>")
    add(md_html(DOCS / "m10-decision-report.md"))
    add("<h3>L.2 — Consolidated visual correction sheet, chapters 01/04/08/09/10 (FINAL-010 §1–2)</h3>")
    add(md_html(DOCS / "artwork-correction-sheet-final.md"))

    html = ("<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
            "<title>EV-ATLAS-FINAL-001 — M09 Authorial Acceptance Package</title>"
            f"<style>{CSS}</style></head><body>{''.join(parts)}</body></html>")
    OUT.write_text(html, encoding="utf-8")
    print(f"wrote {OUT} ({OUT.stat().st_size:,} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
