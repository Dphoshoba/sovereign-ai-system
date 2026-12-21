# TR-06 — Christ's everlasting priesthood — ANALYSIS FINDINGS

**Prepared by:** agent (analysis only — no content edited; no approval recorded)
**Decision owner:** David George (human reviewer). All content remains draft/unverified; programme under production HOLD.
**Date of analysis:** 2026-12-17 (UTC) / 2026-12-18 (ACDT)
**Pack:** `docs/biblical-atlas/review-pack/TR-06-christ-s-everlasting-priesthood.md`
**Source modules opened:** `content/biblical-atlas/chapters/priesthood.ts` · `content/biblical-atlas/explorers/priesthood.ts`
**Integrity:** pack checksums recomputed — `priesthood.ts` (chapter) `2e820222c6812b53` = pack ✓; `explorers/priesthood.ts` `e56e7a85763ae327` = pack ✓.
**Pack↔module verbatim spot-checks (exact substring, 5/5 pass):**
1. "The king of Salem and priest of the Most High God blessed Abraham, who gave him tithes." — pack ✓ / ch5 ✓ / prd ✓
2. "The Aaronic priesthood belonged to the tribe of Levi, but not every Levite was an Aaronic priest." — pack ✓ / ch5 ✓ / prd ✓
3. "Jesus descended from Judah, not Levi (Hebrews 7:14)." — pack ✓ / ch5 ✓ / prd ✓
4. "The former priests stood daily offering sacrifices." — pack ✓ / ch5 ✓ / prd ✓
5. "Believers offer spiritual sacrifices through Jesus Christ" — pack ✓ / ch5 ✓ / prd ✓

**Pack-scope note:** the pack declares a "Priesthood-core subset (promise/oath and anchor entries are reviewed under TR-07/TR-08)". The chapter section "Within the veil" and the explorer entry `priesthood-within-the-veil` are therefore **outside TR-06 pack scope**; the anchor quotation in that entry was nevertheless verified here for completeness and is marked out-of-scope. The `priesthood-two-oaths` entry IS included in this pack and is treated as in-scope.

## Quotation verification

Method: each quoted string normalised (case, punctuation, elision markers ignored) and tested for verbatim presence in the fetched KJV. Verdict key: EXACT / MINOR-VARIANCE (describe) / MISMATCH (describe) / UNVERIFIABLE (why).

| # | Location | Ref | Quoted text (as implemented) | Fetched KJV | Verdict |
|---|---|---|---|---|---|
| 1 | priesthood.ts priesthood-two-oaths.body | Hebrews 7:21 (cited 7:20-22) | "The Lord sware and will not repent, Thou art a priest for ever after the order of Melchisedec." | Heb 7:21: "**The Lord sware and will not repent, Thou art a priest for ever after the order of Melchisedec:**" | **EXACT** (KJV NT spelling "Melchisedec" preserved inside the quote — correct) |
| 2 | priesthood.ts comparison table, row "Divine oath" | Psalm 110:4; Hebrews 7:21 | "'The Lord sware and will not repent' (Psalm 110:4; Hebrews 7:21)" | Heb 7:21: "**The Lord sware and will not repent**…" — BUT Psalm 110:4 KJV: "The LORD **hath sworn**, and will not repent, Thou art a priest for ever after the order of **Melchizedek**." | **EXACT vs Hebrews 7:21**; **MINOR-VARIANCE vs Psalm 110:4** — the quoted wording is the Hebrews (NT) citation form; the Psalm 110:4 KJV wording is "The LORD hath sworn … Melchizedek". Dual citation covers the wording, but the exact string "The Lord sware" is not in Psalm 110:4. |
| 3 | priesthood.ts priesthood-within-the-veil.body | Hebrews 6:19-20 | "which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil; whither the forerunner is for us entered, even Jesus" | "**Which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil; Whither the forerunner is for us entered, even Jesus**, made an high priest for ever…" | **EXACT** (partial; drops trailing clause). **OUT OF TR-06 PACK SCOPE** (anchor → TR-08); verified for module completeness. |

**Counts:** direct quotations checked = **2 in-scope** (#1, #2) + **1 out-of-scope** (#3) = 3 total. **Mismatches = 0.** **Minor-variances = 1** (#2: the Psalm 110:4 leg of the dual citation reads "The LORD hath sworn", not "The Lord sware").

## Contextual relevance

Load-bearing references read in fetched KJV context:
1. **Genesis 14:18-20** (Melchizedek). KJV: "Melchizedek **king of Salem** … **priest of the most high God** … And he **blessed** him … And he gave him **tithes** of all." Content: "king of Salem and priest of the Most High God blessed Abraham, who gave him tithes." **Fair.** (Note: Genesis 14 names him "Abram"; the content says "Abraham," following the Hebrews 7 usage where he is called Abraham — contextually standard, not an error.)
2. **Hebrews 7:1-10** (order/interpretation). KJV: "first being by interpretation **King of righteousness**, and after that also King of Salem, which is, **King of peace**; **Without father, without mother, without descent** … made like unto the Son of God." Content: "Hebrews 7 interprets his titles as righteousness and peace and uses the absence of recorded genealogy to present a likeness to the Son of God. His precise identity should not be asserted beyond Scripture." **Fair and appropriately cautious.**
3. **Hebrews 10:11-14** (finished sacrifice). KJV: "every priest **standeth daily** … But this man, after he had offered **one sacrifice for sins for ever, sat down** on the right hand of God." Content: "The former priests stood daily offering sacrifices. Christ offered one sacrifice for sins and sat down." **Fair.**
4. **Hebrews 7:23-28 / 7:25** (continuing intercession). KJV: "they were **not suffered to continue by reason of death** … he **ever liveth to make intercession** for them." Content: "He ever lives to intercede … His continuing intercession is not another sacrifice." **Fair**; the finished-sacrifice vs continuing-intercession boundary is explicit and contextually sound.
5. **Exodus 28:9-12, 29** (names on garments). KJV 28:12 (shoulder onyx stones, names of Israel) + 28:29: "Aaron shall **bear the names of the children of Israel in the breastplate of judgment upon his heart**." Content: "The high priest bore Israel's names on his garments (Exodus 28:9-12, 29)." **Fair**; both cited verse-groups verified.

No stretched or proof-texted uses. "Judah, not Levi" (Hebrews 7:14, "our Lord sprang out of Juda") and "change of priesthood … change of law" (Hebrews 7:12) are used within context.

## Classification audit

- **priesthood-two-oaths** — labelled `"classification": "theological-interpretation"`, `"origin": "manuscript"`. The distinction between the Hebrews 6 Abrahamic promise/oath and the Hebrews 7 priestly appointment oath is synthesis, **correctly labelled**.
- **priesthood-melchizedek / priesthood-aaron-and-levi / priesthood-judah-order / priesthood-finished-continuing** — labelled `"explicit-scripture"`; each anchored to cited verses (Genesis 14:18-20; Exodus 28; Numbers 18; Hebrews 7; Hebrews 10:11-14; Hebrews 4:14-16). Appropriate.
- **priesthood-royal-priesthood** — labelled `"practical-application"`; body applies 1 Peter 2:5, 9. Appropriate.
- **Comparison table "The Levitical priesthood under Aaron versus Christ's everlasting priesthood"** — labelled `"explicit-scripture"`. Nearly every cell cites a reference. **One cell is uncited inference:** row "Intercession", former-column reads "**Priests who died; no continuing personal intercession**". "Priests who died" is explicit (Hebrews 7:23), but "no continuing personal intercession" is an *inference* (Scripture does not explicitly deny all Aaronic intercession — living priests did intercede in office, e.g. Exodus 28:29-30; Joel 2:17). See PROPOSED #3.
- **priesthood-within-the-veil** — labelled `"explicit-scripture"`; **out of TR-06 pack scope** (anchor/veil → TR-08). Not audited here beyond quotation verification.
- The **"Judahic"** term is consistently presented as a *described* term ("'Judahic' describes His tribal descent — it is not the formal name of His priestly order, and the atlas never presents it as one"), i.e. labelled as a coinage, not as a biblical order-name. Correctly handled.

No unlabelled synthesis presented as explicit Scripture **except** the single uncited inference cell noted above.

## Manuscript divergences

Comparing implemented content against `manuscript-excerpts.json` area TR-06 (keywords "priesthood", "Melchizedek"). Unlike TR-03/04/05, the TR-06 "Melchizedek" excerpt **does contain chapter-05 section prose**, enabling direct comparison. Divergences WITHOUT resolution:

1. **Chapter sections match the manuscript verbatim.** The manuscript excerpt reproduces "Melchizedek / Aaron and Levi / Judah and the eternal order" sections. The implemented `priesthood.ts` chapter sections match these **verbatim** (confirmed by spot-checks 1-3; the manuscript's curly-quote "Judahic" is preserved). No divergence for these three chapter sections.
2. **Explorer entries extend the manuscript (origin label = "manuscript").** The explorer entries labelled `"origin": "manuscript"` contain **added sentences** beyond the manuscript excerpt:
   - `priesthood-aaron-and-levi` adds: "Moses mediated the Mosaic Covenant; Aaron served as high priest — distinct offices never merged." (not in the manuscript excerpt's "Aaron and Levi" paragraph). Provenance acknowledges: "mediator/high-priest distinction per EV-ATLAS-01 §6 item 4."
   - `priesthood-judah-order` adds: "— it is not the formal name of His priestly order, and the atlas never presents it as one." (manuscript reads only "not the formal name of His priestly order").
   - `priesthood-melchizedek` adds the inline citation "(Genesis 14:18-20)". Provenance acknowledges "references added."
   **Divergence:** origin is labelled "manuscript" yet the text is manuscript-plus-governance-additions; provenance strings partially acknowledge this. Listed for editorial decision, not resolved.
3. **Pack-scope overlap.** The pack footnote assigns "promise/oath and anchor entries" to TR-07/TR-08, yet the `priesthood-two-oaths` entry (Hebrews 6 promise/oath material) is **included** in this TR-06 pack, while `priesthood-within-the-veil` (anchor) is **excluded**. Reviewer should be aware of the TR-06/TR-07 overlap on the two-oaths material to avoid double-review or a gap.
4. No theological contradiction between implemented content and manuscript excerpts.

## Objective editorial defects (file + exact strings)

1. **Psalm 110:4 quotation attribution** (also Quotation #2). `content/biblical-atlas/explorers/priesthood.ts` comparison-table row "Divine oath" exact string: `"['Divine oath', \"None recorded for the Aaronic order\", \"'The Lord sware and will not repent' (Psalm 110:4; Hebrews 7:21)\"]"` — the quoted wording matches Hebrews 7:21, but the co-cited Psalm 110:4 KJV reads "The LORD **hath sworn** … Melchizedek". The exact string "The Lord sware" does not occur in Psalm 110:4.
2. **Elided book-less reference.** `content/biblical-atlas/chapters/priesthood.ts:71` exact string `"reference": "10:11–14"` — no book name; elided continuation of the preceding `"Hebrews 7:11–28"` (furtherReading of "The priest who lives forever"). Also reproduced in the pack "Foundational Scripture" list as bare "10:11–14 (KJV)". (Same B6 family.)
3. **Dash-style inconsistency across the chapter/explorer pair.** `priesthood.ts` uses en-dashes (`"Genesis 14:18–20"`, `"Hebrews 10:11–14"`, `"Psalm 110:4"` ranges, `"Hebrews 7:11–28"`) while `explorers/priesthood.ts` uses hyphens (`"Genesis 14:18-20"`, `"Hebrews 7:11-17"`, `"Hebrews 10:11-14"`). Same references, two styles. B6 normalisation pending.
4. **"Melchisedec" vs "Melchizedek" spelling.** Occurs 1× as "Melchisedec" (`priesthood.ts` two-oaths) and 9× as "Melchizedek". **Not a defect:** the single "Melchisedec" is inside the verbatim Hebrews 7:21 quotation (KJV NT spelling) and is correctly preserved; all narrative uses are consistently "Melchizedek". Recorded here to document that it was checked and is intentional.

No spelling errors; no "Judas/Judah" confusion ("Judah"/"Juda" used correctly, "Judas" absent); cross-references resolve to real books/chapters. No ").;" artifacts (TR-06 pack does not serialise array fields).

## PROPOSED refinements (pending review)

**PROPOSED — PENDING REVIEW** (rationale + Scripture basis; NOT applied):

1. **PROPOSED — PENDING REVIEW:** Make Christ's **united royal and priestly offices** explicit in TR-06. Currently the union is present only *typologically* (Melchizedek = "king of Salem" + "priest of the most high God"; the Davidic covenant elsewhere). Consider a direct statement that Christ is both King and Priest after the Melchizedek order. *Rationale:* the theological boundary for this area requires "Christ's united royal and priestly offices preserved"; making it explicit removes reliance on inference. *Scripture basis:* **Zechariah 6:13** ("he shall sit and rule upon his throne; and he shall be **a priest upon his throne**"); Psalm 110:1-4 (session at the right hand + priesthood); Hebrews 7:1-3 (king of righteousness/peace + priest). [Zechariah 6:9-15 fetched and cached this session.]
2. **PROPOSED — PENDING REVIEW:** Clarify the Psalm 110:4 / Hebrews 7:21 dual citation (defect D1) — e.g. annotate the table cell "quoted as in Hebrews 7:21 (cf. Psalm 110:4 'The LORD hath sworn')" so the wording-to-source match is transparent. *Rationale:* the exact string is the Hebrews form, not the Psalm form. *Scripture basis:* Psalm 110:4; Hebrews 7:21.
3. **PROPOSED — PENDING REVIEW:** In the comparison table, either cite or qualify the inference cell "no continuing personal intercession" (row Intercession, former column) — e.g. "(cf. Hebrews 7:23 — priests prevented by death from continuing)" — or adjust the table's "explicit-scripture" classification to reflect that this cell is inferred. *Rationale:* keeps the label honest. *Scripture basis:* Hebrews 7:23-25.
4. **PROPOSED — PENDING REVIEW:** Resolve the B6 dash-normalisation and the book-less "10:11–14" elision across `priesthood.ts`/`explorers/priesthood.ts`. *Rationale:* objective consistency; no doctrinal effect.

No boundary violations found: Levitical/Aaronic priesthood distinguished from Christ's everlasting Melchizedek-order priesthood; finished sacrifice distinguished from continuing intercession; "Judahic" never presented as a formal order name; Moses-mediator never merged with Aaron-priesthood (restated in `priesthood-aaron-and-levi`).

## Artwork & resources

**Associated plate / correction ids (from pack "Related artwork"):**
- `image15.jpg` (**atlas-plate-05**) — "Atlas plate 05 — The Priesthood" — classification **illustrative-typology** — correction **corr-anchor-within-veil** (open): "Anchor must be entirely within the heavenly veil." (Note: the anchor subject belongs to TR-08; the plate is associated with this area's artwork record.)
- Module illustration record (`priesthood.ts:78-85`): plate "Atlas plate 05", src `/api/biblical-atlas/artwork/image15.jpg`, `artworkState: "pending-review"`. Caption/alt: "Revised anchor illustration. Hebrews 6:19–20 places the anchor within the veil; the visual is symbolic."

**Downloadable resources (module `externalResources`):**
- "Scripture reading resource" → https://www.biblegateway.com/
- "Further teaching" → https://www.echoesandvisions.com/

## Evidence appendix (fetch URLs + retrieved dates)

KJV via `https://bible-api.com/<ref>?translation=kjv` (UA header sent; cached `/tmp/kjv-cache-a.json`). All retrieved **2026-12-17 (UTC) / 2026-12-18 (ACDT)**.

- genesis 14:18-20 → https://bible-api.com/genesis+14:18-20?translation=kjv
- hebrews 7:1-10 → https://bible-api.com/hebrews+7:1-10?translation=kjv
- hebrews 7:11-28 → https://bible-api.com/hebrews+7:11-28?translation=kjv
- hebrews 7:11-17 → https://bible-api.com/hebrews+7:11-17?translation=kjv
- hebrews 7:20-22 → https://bible-api.com/hebrews+7:20-22?translation=kjv
- hebrews 7:23-28 → https://bible-api.com/hebrews+7:23-28?translation=kjv
- hebrews 7:12 / 7:14 / 7:25 → https://bible-api.com/hebrews+7:12 (etc.)?translation=kjv
- hebrews 6:13-20 → https://bible-api.com/hebrews+6:13-20?translation=kjv
- hebrews 10:11-14 → https://bible-api.com/hebrews+10:11-14?translation=kjv
- hebrews 4:14-16 → https://bible-api.com/hebrews+4:14-16?translation=kjv
- hebrews 9:24 → https://bible-api.com/hebrews+9:24?translation=kjv
- psalm 110:4 → https://bible-api.com/psalm+110:4?translation=kjv
- psalm 110:1-4 → https://bible-api.com/psalm+110:1-4?translation=kjv
- exodus 28:1-12 → https://bible-api.com/exodus+28:1-12?translation=kjv
- exodus 28:29 → https://bible-api.com/exodus+28:29?translation=kjv
- numbers 18:1-7 → https://bible-api.com/numbers+18:1-7?translation=kjv
- 1 peter 2:5 / 2:9 → https://bible-api.com/1+peter+2:5 (etc.)?translation=kjv
- hebrews 13:15-16 → https://bible-api.com/hebrews+13:15-16?translation=kjv
- genesis 22:16-18 → https://bible-api.com/genesis+22:16-18?translation=kjv
- zechariah 6:9-15 (proposed-refinement evidence) → https://bible-api.com/zechariah+6:9-15?translation=kjv

Checksum recomputation (sha256/16) performed locally against both source modules; manuscript source `From_Creation_to_Eternity_Revised_Master.docx` sha256 `aa2a5eda30489a46…` per `manuscript-excerpts.json`.

*End of TR-06 findings. No approval recorded; decision belongs to David George.*
