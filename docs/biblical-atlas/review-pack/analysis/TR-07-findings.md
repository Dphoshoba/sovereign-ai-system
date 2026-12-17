# TR-07 — The promise and oath · Review findings

**Prepared:** 2026-12-18 (ACDT) · **Prepared by:** automated review agent (analysis only)
**Decision owner:** David George — nothing in this file records or implies approval; all items remain draft/unverified and AWAITING DECISION.
**Named source module:** `content/biblical-atlas/explorers/priesthood.ts` (pack checksum `e56e7a85763ae327…`). Chapter module `content/biblical-atlas/chapters/priesthood.ts` was opened as context (not checksum-named for this area).
**Scope note:** Range validity was machine-checked previously via `content/biblical-atlas/sources/kjv-versification.json` and was **not** redone here. KJV wording verified via bible-api.com (KJV) on 2026-12-18; cache `/tmp/kjv-cache-b.json`.

**Pack spot-check (verbatim fidelity):** 4/4 quoted sentences from the pack matched the module as exact substrings (raw and normalised): "Jesus descended from Judah, not Levi (Hebrews 7:14)." · "'Judahic' describes His tribal descent — it is not the formal name of His priestly order, and the atlas never presents it as one." · "These related passages should not be confused: the Abrahamic oath grounds the anchor of hope" · "The teaching diagram below places the anchor inside the veil; the visual is symbolic." The pack's verbatim text is a faithful extract of the module.

**Theological boundary check (all HELD — no violations found):**
- Two immutable things (promise + oath, Hebrews 6:13-20) preserved: entry `priesthood-two-oaths` ("two immutable things giving strong consolation to those who flee for refuge").
- Abrahamic oath distinguished from the priesthood oath of Psalm 110:4: dedicated entry `priesthood-two-oaths` plus module `qualifications[2]`; matches the pack's existing editorial flag.
- Anchor itself enters within the heavenly veil: entry `priesthood-within-the-veil` ("belongs within the heavenly veil … not in the sea of human distress"; diagram "places the anchor inside the veil").
- Christ the forerunner and everlasting High Priest: quoted Hebrews 6:19-20 ("the forerunner … even Jesus"); table row "Everlasting — the power of an endless life (Hebrews 7:16, 24)".

## Quotation verification

Comparison is word-for-word after normalisation (case, punctuation, dashes and quote marks ignored). "EXACT (fragment)" means the quoted words appear verbatim and contiguously in the cited KJV passage.

| # | Quoted text (location) | Cited ref | KJV (cited span) | Verdict | Notes |
|---|---|---|---|---|---|
| 1 | 'The Lord sware and will not repent, Thou art a priest for ever after the order of Melchisedec.' — entry `priesthood-two-oaths` | Hebrews 7:20-22 | "…The Lord sware and will not repent, Thou art a priest for ever after the order of Melchisedec:)" (v21) | **EXACT** | Attribution in body is to the Hebrews 7 appointment oath — correct. Psalm 110:4 KJV reads "The LORD hath sworn, and will not repent, Thou art a priest for ever after the order of Melchizedek"; the quoted wording is the Hebrews quotation-form, and the body attributes it there. |
| 2 | 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil; whither the forerunner is for us entered, even Jesus' — entry `priesthood-within-the-veil` | Hebrews 6:19-20 | "Which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil; Whither the forerunner is for us entered, even Jesus, made an high priest for ever after the order of Melchisedec." | **EXACT (fragment)** | Quote stops cleanly at "even Jesus"; remainder of v20 not quoted, no words altered. |
| 3 | 'The Lord sware and will not repent' — comparison table, "Divine oath" row | "(Psalm 110:4; Hebrews 7:21)" | Ps 110:4: "The LORD **hath sworn**, and will not repent"; Heb 7:21: "The Lord **sware** and will not repent" | **MINOR-VARIANCE vs Psalm 110:4 / EXACT vs Hebrews 7:21** | Quoted wording is verbatim the Hebrews 7:21 form; Psalm 110:4 KJV differs ("hath sworn"). The cell cites both refs without indicating the wording follows Hebrews. See PROPOSED refinement P-07-2. |
| 4 | "He ever liveth to make intercession" — comparison table, "Intercession" row (unquoted, verbatim wording) | Hebrews 7:25 | "…seeing he ever liveth to make intercession for them." | **EXACT (fragment)** | Presented as table shorthand with reference; wording verbatim. |

No MISMATCH and no UNVERIFIABLE items in this area. Non-quoted allusions checked for accuracy: "power of an endless life" (Hebrews 7:16 — verbatim phrase), "sprang out of Juda"/Judah descent (Hebrews 7:14 — accurate), "change of law" (Hebrews 7:12 — accurate), "Surety" (Hebrews 7:22 "made a surety of a better testament" — accurate), Genesis 22:16-18 as the explicit Abrahamic oath ("By myself have I sworn" — accurate).

## Contextual relevance

Load-bearing references checked in context (full KJV retrieved):
1. **Hebrews 6:13-20** — the promise-to-Abraham/oath passage; "two immutable things", "strong consolation", "fled for refuge", anchor "within the veil", "forerunner … even Jesus". Entry `priesthood-two-oaths` and entry `priesthood-within-the-veil` both use it exactly as the text reads. Not stretched.
2. **Hebrews 7:20-22** — the priestly appointment oath plus "surety of a better testament". Used precisely for the distinction the entry draws. Not stretched.
3. **Psalm 110:4** — source of the appointment oath; correctly listed alongside Hebrews 7:20-22. Minor wording nuance only (table row, see #3 above).
4. **Genesis 22:16-18** — "By myself have I sworn": the explicit OT oath to Abraham underlying Hebrews 6:13-17. Correctly cited as the Abrahamic-oath anchor. Not stretched.
5. **Leviticus 16:2, 12-15** — cited under `priesthood-within-the-veil` for the OT "within the vail" sanctuary backdrop (v16:2 "the holy place within the vail before the mercy seat"). Supports the veil imagery contextually; the entry does not over-read it. Not stretched.

No stretched uses identified in this area.

## Classification audit

| Unit | Label as implemented | Assessment |
|---|---|---|
| `priesthood-judah-order` | explicit-scripture | Core claims are explicit (Heb 7:12, 14; Ps 110:4). The final sentence ("'Judahic' … the atlas never presents it as one") is an editorial/terminology clarification, not Scripture; it is transparently about atlas usage, so acceptable inside the labelled entry. Minor nuance noted, no action required. |
| `priesthood-two-oaths` | theological-interpretation | Correct: the distinction drawn between the two oaths is synthesis, and it is labelled. |
| `priesthood-within-the-veil` | explicit-scripture | Core claim quotes Heb 6:19-20 verbatim; "the teaching diagram … the visual is symbolic" explicitly flags the illustrative layer. Correctly labelled. |
| Comparison table (module-level) | explicit-scripture | Rows are per-facet citations. One row ("Divine oath — None recorded for the Aaronic order") is an argument from silence, i.e. interpretive, inside an explicit-scripture table. Minor unlabelled-synthesis observation; listed, not resolved. |

Unlabelled synthesis list (all minor): (a) the "None recorded" silence-argument table row; (b) the atlas-usage clarification embedded in `priesthood-judah-order` (self-evident as editorial, low risk).

## Manuscript divergences

Compared against `manuscript-excerpts.json` area TR-07 (two "oath" excerpts) and the TR-08 "anchor" excerpt (which carries manuscript chapter 05 text):
1. **Consistent:** manuscript "The promise and oath in Hebrews 6 give strong consolation, while the priestly oath in Hebrews 7 establishes Christ's enduring priesthood. These related passages should not be confused." ↔ implemented `priesthood-two-oaths` (same distinction; the sentence "These related passages should not be confused" is carried verbatim).
2. **Consistent:** manuscript "The explicit oath to Abraham is in Genesis 22:16–18; Christ is Surety in Hebrews 7:22." ↔ implemented scriptures list (Genesis 22:16-18; Hebrews 7:22 Surety).
3. **Addition (not contradiction):** implemented entries add the direct quotations of Hebrews 7:21 and Hebrews 6:19-20 and the sentence "and the atlas never presents it as one" (vs manuscript "'Judahic' describes His tribal descent, not the formal name of His priestly order."). Additions strengthen the stated safeguards; listed for completeness.
4. **Scope observation (excerpt artefact):** the TR-07 keyword excerpts ("oath") are drawn mostly from manuscript chapter 03 (four provisions of the New Covenant, Lord's Supper, mediator/priest discussion). That material is not implemented in this area's units and does not belong to the priesthood explorer; the four-provisions material is not contradicted, simply out of this area's scope. Listed, not resolved.

No contradictions between implemented text and manuscript excerpts were found for TR-07.

## Objective editorial defects

1. **Pack-internal artwork inconsistency (cross-reference):** TR-07 pack, "Related artwork" section — exact string `_No plate is registered to this area's chapters._` Yet the area's units carry `relatedChapterIds: ["ev-atlas-05-priesthood"]` and plate 05 is registered to `ev-atlas-05-priesthood` in `content/biblical-atlas/gallery.ts` (`"atlas-plate-05"`, image15.jpg) and in `content/biblical-atlas/chapters/priesthood.ts` `illustrations` ("Atlas plate 05"). The entry `priesthood-within-the-veil` even refers to "The teaching diagram below". Whether plate 05 should surface in TR-07's artwork table is a pack-generation question — listed, not resolved (see also TR-08 findings, where the open correction corr-anchor-within-veil sits on plate 05).
2. **Dangling spatial reference (conditional):** `content/biblical-atlas/explorers/priesthood.ts`, entry `priesthood-within-the-veil`, exact string `The teaching diagram below places the anchor inside the veil` — the explorer module itself carries no diagram/illustration; the anchor plate lives at chapter level (chapters/priesthood.ts, plate 05). If explorer entries can render independently of the chapter plate, "below" points at nothing. Listed with file + string; not resolved.
3. No typos or grammar defects found in the area's verbatim text. Terminology: prose uses "Melchizedek" while KJV quotations keep "Melchisedec" — each spelling matches its context (modern prose vs KJV quote); consistent, not a defect.
4. Cross-reference IDs verified: all `relatedTimelineEventIds` used by this area's entries (`tl-06-abraham-promise`, `tl-09-moses-law`, `tl-15-ascension-priesthood`) exist in `content/biblical-atlas/timeline.ts`; all `relatedChapterIds` exist in the theme→chapter map (`timeline.ts` lines 27-32) and `gallery.ts`.

## PROPOSED refinements (pending review)

- **P-07-1 · PROPOSED — PENDING REVIEW.** In `priesthood-two-oaths`, optionally extend the quoted oath to Psalm 110:4's own wording in a parenthetical (e.g. noting the Hebrews 7:21 quotation-form of Psalm 110:4) so readers see both KJV forms. Rationale: the area's boundary is precisely the two-oaths distinction; showing that Hebrews 7:21 quotes Psalm 110:4 in its own wording sharpens it. Scripture basis: Psalm 110:4; Hebrews 7:20-22 (KJV).
- **P-07-2 · PROPOSED — PENDING REVIEW.** In the comparison table "Divine oath" row, re-cite `'The Lord sware and will not repent' (Psalm 110:4; Hebrews 7:21)` as wording following Hebrews 7:21 (e.g. "(Hebrews 7:21, quoting Psalm 110:4)"). Rationale: the quoted words match Hebrews 7:21 exactly; Psalm 110:4 KJV reads "hath sworn" — the current dual citation could imply the wording is identical in both. Scripture basis: Psalm 110:4; Hebrews 7:21 (KJV).
- **P-07-3 · PROPOSED — PENDING REVIEW.** Consider adding a cross-pointer from `priesthood-two-oaths` to Genesis 22:16-18 in the body (not only the scriptures list), since Hebrews 6:13-17 explicitly rests on that oath. Rationale: strengthens the Abrahamic-oath grounding the entry already claims. Scripture basis: Genesis 22:16-18; Hebrews 6:13-17 (KJV).

No changes have been made; all three await reviewer decision.

## Artwork & resources

- Pack states: `_No plate is registered to this area's chapters._` and "Proposed correction: None proposed by the agent."
- Registry reality (listed as defect 1 above): plate 05 — "Atlas plate 05 — The Priesthood" (`image15.jpg`, classification illustrative-typology, caption "Revised anchor illustration: Hebrews 6:19-20 places the anchor within the veil; the visual is symbolic.", open correction `corr-anchor-within-veil`) is registered to chapter `ev-atlas-05-priesthood`, which this area's entries reference. The correction itself is tracked under TR-08 (anchor area).
- External resources in the chapter module: Scripture reading resource `https://www.biblegateway.com/`; Further teaching `https://www.echoesandvisions.com/` (both listed in `chapters/priesthood.ts` `externalResources`).

## Evidence appendix (URLs + dates)

KJV text retrieved 2026-12-18 via bible-api.com (UA-header recipe), cached at `/tmp/kjv-cache-b.json`:
- https://bible-api.com/hebrews+6:13-20?translation=kjv (fetched 2026-12-18)
- https://bible-api.com/hebrews+7:11-17?translation=kjv (2026-12-18)
- https://bible-api.com/hebrews+7:20-22?translation=kjv (2026-12-18)
- https://bible-api.com/psalms+110:4?translation=kjv (2026-12-18)
- https://bible-api.com/genesis+22:16-18?translation=kjv (2026-12-18)
- https://bible-api.com/hebrews+9:24?translation=kjv (2026-12-18)
- https://bible-api.com/leviticus+16:2?translation=kjv (2026-12-18)
- https://bible-api.com/leviticus+16:12-15?translation=kjv (2026-12-18)
- https://bible-api.com/hebrews+7:25?translation=kjv (2026-12-18)

Inputs: pack `docs/biblical-atlas/review-pack/TR-07-the-promise-and-oath.md` (content checksum `85f9df7469655bcc`); module `content/biblical-atlas/explorers/priesthood.ts`; `docs/biblical-atlas/review-pack/manuscript-excerpts.json` (master docx sha256 `aa2a5eda30489a46…`); `content/biblical-atlas/gallery.ts`; `content/biblical-atlas/timeline.ts`; `docs/biblical-atlas/review-pack/artwork-inspection.md`. Method: normalised-substring comparison (case/punctuation/dash-insensitive); verdicts EXACT / MINOR-VARIANCE / MISMATCH / UNVERIFIABLE; no content files were modified.
