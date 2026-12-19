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
<li><a href="#k">K — Decision summary sheet</a></li>
</ol>
""")

    # ---------- A: executive ----------
    add('<h2 id="a">A — Executive summary &amp; milestone dispositions</h2>')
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
        "stands withdrawn (its actual bounds: 0.6–2.1%). "
        "<strong>Your decision (F.1):</strong> (a) rely on the guideline + ship the acknowledgement, or "
        "(b) send the courtesy/confirmation request anyway (recommended if any commercial use, print run, or "
        "territorial doubt exists), and (c) confirm non-commercial purpose. Commercial distribution requires "
        "written permission regardless of quantity. Reconfirm quantities after the §8 coordinated regeneration "
        "(re-run one command: <code>scripts/atlas/audit_quoted_verses.py</code>) and re-verify the live CUP page "
        "before publication.</p>")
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

    # ---------- K: decision summary ----------
    add('<h2 id="k">K — Decision summary sheet</h2>')
    add("""<table><thead><tr><th>Id</th><th>Decision</th><th>Section</th><th>Your disposition</th></tr></thead><tbody>
<tr><td>B.2</td><td>TR-01 final confirmation</td><td><a href="#b1">B.2</a></td><td>&nbsp;</td></tr>
<tr><td>B.3</td><td>TR-02 final confirmation</td><td><a href="#b2">B.3</a></td><td>&nbsp;</td></tr>
""" + "".join(
        f'<tr><td>C.{i-2}</td><td>{title} area decision</td><td><a href="#c{i}">C.{i-2}</a></td><td>&nbsp;</td></tr>\n'
        for i, (_, title) in enumerate(trs, 3)) + """
<tr><td>D</td><td>Objective-corrections ledger ratification</td><td><a href="#d">D</a></td><td>&nbsp;</td></tr>
<tr><td>E.2</td><td>Plate 02 correction spec (MANDATORY artwork)</td><td><a href="#e2">E.2</a></td><td>&nbsp;</td></tr>
<tr><td>E.4</td><td>Plate 06 correction spec (MANDATORY artwork)</td><td><a href="#e4">E.4</a></td><td>&nbsp;</td></tr>
<tr><td>E.5</td><td>Front-matter proof</td><td><a href="#e5">E.5</a></td><td>&nbsp;</td></tr>
<tr><td>E.6</td><td>Optional artwork variants</td><td><a href="#e6">E.6</a></td><td>&nbsp;</td></tr>
<tr><td>F.1</td><td>Cambridge UP request — authorise sending?</td><td><a href="#f1">F.1</a></td><td>&nbsp;</td></tr>
<tr><td>G</td><td>Release scope (Option A recommended)</td><td><a href="#g">G</a></td><td>&nbsp;</td></tr>
<tr><td>H</td><td>Walkthrough outcome</td><td><a href="#h">H</a></td><td>&nbsp;</td></tr>
</tbody></table>
<p class="hold">Soli Deo Gloria — To God Alone Be the Glory. Production HOLD remains until the M10 GO decision.</p>
""")

    html = ("<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
            "<title>EV-ATLAS-FINAL-001 — M09 Authorial Acceptance Package</title>"
            f"<style>{CSS}</style></head><body>{''.join(parts)}</body></html>")
    OUT.write_text(html, encoding="utf-8")
    print(f"wrote {OUT} ({OUT.stat().st_size:,} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
