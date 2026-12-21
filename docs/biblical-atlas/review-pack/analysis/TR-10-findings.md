# TR-10 — The Ark of Salvation · Review findings

**Prepared:** 2026-12-18 (ACDT) · **Prepared by:** automated review agent (analysis only)
**Decision owner:** David George — nothing in this file records or implies approval; all items remain draft/unverified and AWAITING DECISION.
**Named source modules:** `content/biblical-atlas/chapters/salvation.ts` (pack checksum `44e257ccac999efc…`) and `content/biblical-atlas/explorers/salvation.ts` (pack checksum `5886b6139db4c70a…`). Both opened in full (entries, comparison table, provision set, qualifications).
**Scope note:** Range validity previously machine-checked via `kjv-versification.json` — not redone. KJV wording verified via bible-api.com (KJV) 2026-12-18; cache `/tmp/kjv-cache-b.json`.

**Pack spot-check (verbatim fidelity):** 5/5 quoted sentences from the pack matched the named modules as exact substrings (raw and normalised): "Calling Christ the Ark of Salvation is an illustrative analogy, not a formal biblical title." (chapter) · "Calling Christ the 'Ark of Salvation' is an illustrative analogy, not a formal biblical title." (explorer) · "Picture a vessel representing refuge in Christ amid a sea depicting sin and its consequences." · "the promise is not that every storm disappears, but that the risen Forerunner has entered God's presence." · "The analogy does not promise immunity from earthly suffering." The pack's verbatim text is a faithful extract of both modules.

**Theological boundary check (all HELD — no violations found):**
- **Ark of Salvation = illustrative representation, never conflated:** explorer entry `salvation-greater-refuge` is classified **illustrative-typology** and headed "The greater refuge — analogy, not title"; body: "Calling Christ the 'Ark of Salvation' is an illustrative analogy, not a formal biblical title"; comparison table titled "Noah's Ark and salvation in Christ — illustrative typology (not an explicit biblical title)" with classification field `illustrative-typology`; qualification: "'Ark of Salvation' is an illustrative analogy, never presented as an explicit biblical title for Christ"; plate 07 caption: "Christ as the Ark is a teaching analogy". Noah's historical ark is kept in its own column/entry (`salvation-noahs-refuge`, explicit-scripture, Genesis citations). **One tension noted:** chapter subtitle uses the title bare — see defects #1 and PROPOSED P-10-5.
- **Sea illustrates sin and its consequences:** chapter "The anchor of hope" — "a sea depicting sin and its consequences"; table row "Sin and its consequences". Held.
- **Salvation across penalty / power / presence:** provision set `threefold-salvation-framework` labelled "theological teaching categories, not an explicit biblical triad" (classification theological-interpretation) with justification (Rom 5:9), sanctification (Rom 6:14), glorification (Rom 8:23); entry `salvation-human-condition`: "guilt, dominion and ultimately the presence of sin"; qualification present. Held.
- **No promise of immediate immunity from suffering, sickness or earthly death:** "The analogy does not promise immunity from earthly suffering"; "Suffering and sickness belong to the fallen creation, but Scripture does not attribute every individual illness to personal sin (John 9:1-3)"; "The believer may encounter storms, grief and suffering while remaining anchored in hope"; qualification "Salvation does not imply immunity from all present earthly suffering"; plate caption "Salvation does not guarantee freedom from present suffering". Held.

## Quotation verification

Normalisation: case, punctuation, dashes and quote marks ignored; word-for-word.

**A. Direct quotations (quotation-marked in implemented text — all in `explorers/salvation.ts`; chapter module contains none):**

| # | Quoted text (location) | Cited ref | KJV (cited span) | Verdict | Notes |
|---|---|---|---|---|---|
| 1 | 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil' — entry `salvation-anchor-of-hope` | Hebrews 6:19 | "Which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil;" | **EXACT (fragment)** | Clean truncation at verse end. |
| 2 | 'Noah found grace in the eyes of the LORD' — comparison table, "Grace" row | Genesis 6:8 | "But Noah found grace in the eyes of the LORD." | **EXACT (fragment)** | Verse-initial "But" elided; no words altered. |
| 3 | 'Being justified by his blood, we shall be saved from wrath through him.' — provision set, penalty item note | Romans 5:9 | "Much more then, being **now** justified by his blood, we shall be saved from wrath through him." | **MINOR-VARIANCE** | One word omitted inside a quotation-marked span: KJV "being **now** justified" → quoted "Being justified". No ellipsis marks the omission. The note's own gloss ("Completed standing") actually leans on the "now". See P-10-1. |
| 4 | 'Sin shall not have dominion over you.' — provision set, power item note | Romans 6:14 | "For sin shall not have dominion over you: for ye are not under the law, but under grace." | **EXACT (fragment)** | Verse-initial "For" elided. |
| 5 | 'Waiting for the adoption, to wit, the redemption of our body.' — provision set, presence item note | Romans 8:23 | "…waiting for the adoption, to wit, the redemption of our body." | **EXACT (fragment)** | |

**B. Near-verbatim / adapted renderings (NOT quotation-marked — table cells and body with parenthetical refs). Assessed for accuracy:**

| # | Implemented rendering (location) | Cited ref | KJV wording | Verdict | Notes |
|---|---|---|---|---|---|
| 6 | "By grace are ye saved through faith" — table, Grace row | Ephesians 2:8 | "For by grace are ye saved through faith" | **EXACT (fragment)** | |
| 7 | "We have fled for refuge to lay hold upon the hope set before us" — table, Refuge row | Hebrews 6:18 | "**who** have fled for refuge to lay hold upon the hope set before us" | **MINOR-VARIANCE (adapted)** | Pronoun who→We; unquoted cell but word-for-word apart from the pronoun — reads as a quote. See P-10-2. |
| 8 | "Kept by the power of God unto eternal life" — table, Preservation row | 1 Peter 1:3-5; John 10:28 | 1 Pet 1:5 "kept by the power of God **through faith unto salvation**"; John 10:28 "I give unto them **eternal life**" | **MINOR-VARIANCE (conflated)** | Two verses fused into one quasi-quotation; "unto eternal life" is not in 1 Peter 1:5. Both refs cited, so not misattribution, but the fusion is invisible to a reader. See P-10-3. |
| 9 | "An inheritance incorruptible, reserved in heaven" — table, Inheritance row | 1 Peter 1:4 | "To an inheritance incorruptible, **and undefiled, and that fadeth not away,** reserved in heaven for you" | **MINOR-VARIANCE (silent elision)** | Middle phrase dropped with no ellipsis. |
| 10 | "Redemption through His blood, the forgiveness of sins" — table, Redemption row | Ephesians 1:7 | "In whom we have redemption through his blood, the forgiveness of sins" | **EXACT (fragment)** | (Colossians 1:14 parallel wording also matches.) |
| 11 | "The wages of sin is death" — table, Sin row | Romans 6:23 | "For the wages of sin is death" | **EXACT (fragment)** | |
| 12 | "God's longsuffering waited while the ark was preparing" — table, Warning row | 1 Peter 3:20 | "the longsuffering of God waited in the days of Noah, while the ark was **a** preparing" | **Paraphrase — accurate** | Word order/possessive changed; unquoted. |
| 13 | "The earth was filled with violence; the flood came" — table, Sin row | Genesis 6:5-13 | Gen 6:11/13 "the earth was filled with violence" | **EXACT (fragment) + summary clause** | Second clause is fair summary of 6:13, 7:11-12 context. |
| 14 | "two immutable things in which it **is** impossible for God to lie" — body, `salvation-anchor-of-hope` (unquoted) | Hebrews 6:13-18 | Heb 6:18 "two immutable things, in which it **was** impossible for God to lie" | **MINOR-VARIANCE (tense, unquoted)** | was→is in indirect rendering; unquoted so permissible, noted for strictness. |
| 15 | "Noah moved with fear and obeyed" — table, Faith row | Hebrews 11:7 | "By faith Noah … moved with fear, prepared an ark" | **Paraphrase — accurate** | |
| 16 | "The gospel warns and calls while the day of salvation lasts" — table, Warning row | 2 Corinthians 6:2; Hebrews 3:7-8 | "behold, now is the day of salvation"; "Today if ye will hear his voice" | **Paraphrase — accurate** | Within the labelled typology frame. |
| 17 | "God delivers believers from the power of darkness into the kingdom of His dear Son" — body, `salvation-darkness-to-inheritance` | Colossians 1:13-14 | "Who hath delivered us from the power of darkness, and hath translated us into the kingdom of his dear Son" | **Close paraphrase — accurate** | Tense/person shift only. |

No MISMATCH items. No UNVERIFIABLE items — every cited reference in both modules was retrieved (including Romans 3:22-23, 8:1, Galatians 5:16, 1 John 3:2, Hebrews 3:7-8, Genesis 8:11-12, 8:20-22, Ephesians 2:1-3, Colossians 1:20-22, John 9:1-3, John 10:28, Hebrews 7:25).

## Contextual relevance

1. **1 Peter 3:18-22** (load-bearing — the only explicit apostolic ark/Christ connection) — retrieved text connects Noah's days, the ark, "eight souls … saved by water", and "the like figure whereunto even baptism doth also now save us … by the resurrection of Jesus Christ". The entry says exactly this ("explicitly connects Noah's deliverance with baptism and Christ's resurrection") and stops there; everything beyond (Christ-as-Ark) is labelled analogy. **Not stretched — model handling.**
2. **Hebrews 6:13-20 / 6:18-19** — promise, oath, refuge, anchor-within-the-veil. The anchor entry's every clause is in the text ("fled for refuge" v18; "anchor … within the veil" v19; Forerunner v20). Not stretched.
3. **Genesis 6:8-22 + 7:16 + 8:20-22 + 9:8-17** — grace (6:8), instructions/obedience (6:22), "the LORD shut him in" (7:16), altar after deliverance (8:20), covenant of earthly preservation (9:8-17 "neither shall all flesh be cut off any more by the waters of a flood"). The `salvation-noahs-refuge` claims each map to the cited verses. "Eight souls" matches 1 Peter 3:20/2 Peter 2:5 and Genesis 7:13. Not stretched.
4. **Romans 5:9 / 6:14 / 8:23** (threefold framework anchors) — wrath-deliverance through justification; sin's dominion denied under grace; bodily redemption awaited. Each verse genuinely carries its assigned facet. Not stretched.
5. **John 9:1-3** — "Neither hath this man sinned, nor his parents: but that the works of God should be made manifest in him" — precisely supports "Scripture does not attribute every individual illness to personal sin". Not stretched.
6. Mild interpretive cells inside the **labelled** typology table: "An inherited earth renewed after judgment (Genesis 8:11-12)" (olive-leaf as renewed earth — fair, homiletic) and "Deliverance from the flood's judgment" (no citation, typological). Both sit under the table's explicit "illustrative typology (not an explicit biblical title)" label — acceptable, listed for completeness.

No stretched uses requiring escalation; the ark/Christ analogy stays inside its labelled frame throughout.

## Classification audit

| Unit | Label as implemented | Assessment |
|---|---|---|
| `salvation-human-condition` | explicit-scripture | Claims anchored in Rom 3:23; 6:23; John 9:1-3; Eph 2:1-3. The triadic phrasing "guilt, dominion and ultimately the presence of sin" imports the threefold framework **without an inline label here** — the framework IS labelled module-wide (provision set + qualifications), so risk is low. **Minor**, listed. |
| `salvation-noahs-refuge` | explicit-scripture | Every sentence has a direct citation and matches it. Correct. |
| `salvation-greater-refuge` | **illustrative-typology** | **Correct — this is the ark-as-illustration unit and it is explicitly labelled**, in heading ("analogy, not title"), classification, and body. Passes the task's priority check. |
| `salvation-anchor-of-hope` | explicit-scripture | Verbatim Hebrews 6:19 quote + explicit Heb 6:13-18 content. "not in the sea of human distress" is a boundary negation; the sea-as-sin illustration itself lives in labelled locations (chapter "Picture a vessel…", typology table). Correct. |
| `salvation-fullness` | theological-interpretation | Seven-dimension synthesis, labelled. Correct. |
| `salvation-darkness-to-inheritance` | explicit-scripture | First two sentences explicit (Col 1:13-14; 1 Pet 1:3-5; Heb 7:25 intercession). Final sentence ("storms, grief and suffering … anchored in hope … risen Forerunner") is devotional/illustrative application inside an explicit-scripture entry — **minor unlabelled synthesis** (it functions as an anti-immunity guard, i.e. protective). Listed, not resolved. |
| Comparison table | illustrative-typology | Labelled in both title and classification field. Correct. |
| Provision set `threefold-salvation-framework` | theological-interpretation | Labelled "theological teaching categories, not an explicit biblical triad". Correct — traditional systematic material properly flagged. |
| Chapter module sections | (chapter format has no classification field) | The chapter's illustrative layer self-signals in text: "Picture a vessel representing…", "is an illustrative analogy, not a formal biblical title"; plate 07 caption adds "Christ as the Ark is a teaching analogy". Labelling discipline is carried, though the chapter subtitle itself is unqualified (defect 1). |

Unlabelled-synthesis list (all minor): triadic phrasing in `salvation-human-condition`; storm/anchor devotional sentence in `salvation-darkness-to-inheritance`; chapter subtitle "…to the Ark of Salvation" (title-level, qualified two sections later).

## Manuscript divergences

1. **UNVERIFIABLE — excerpt set does not contain chapter 07.** `manuscript-excerpts.json` area TR-10 holds exactly two excerpts, both keyword "salvation", and **both are master-timeline front matter** ("Redemption is not an improvised response to the fall…"; "The seven threads… salvation reveals deliverance…"). Neither contains the manuscript's chapter 07 "Salvation" teaching text. The pack's own "Manuscript excerpt" section shows the same timeline material. Consequence: implemented-vs-manuscript divergence for TR-10's teaching units **cannot be verified from the provided excerpts** — reported as UNVERIFIABLE rather than guessed. (Both modules' provenance strings claim derivation from master manuscript chapter 07, docx sha256 `aa2a5eda30489a46…`; verifying that claim needs the docx or a re-extraction — listed, not resolved.)
2. **Consistent within what is available:** manuscript seven-threads line "salvation reveals deliverance" ↔ explorer `christFocus` "Salvation reveals deliverance: the Ark preserved mortal life; Christ gives eternal life — anchored within the veil where the Forerunner has entered." Thread formula preserved.
3. **Cross-area consistency:** the anchor material in TR-10 ("secured within the heavenly veil … not in the sea of human distress") agrees with TR-07/TR-08 implemented text and with the manuscript excerpts there ("The anchor of hope enters within the veil"). No contradiction between areas.

## Objective editorial defects

1. **Chapter subtitle adopts the analogy title bare; explorer subtitle does not:** `content/biblical-atlas/chapters/salvation.ts` — exact string `subtitle: "From the Ark of Noah to the Ark of Salvation"` vs `content/biblical-atlas/explorers/salvation.ts` — exact string `subtitle: "From the Ark of Noah to the refuge of Christ"`. Terminology inconsistency between the paired modules; the chapter subtitle presents "the Ark of Salvation" unqualified at first impression (qualified in the third section body and the plate caption). Listed — boundary not violated, but the asymmetry is objective. See P-10-5.
2. **Inline-cited reference absent from scriptures array:** `content/biblical-atlas/explorers/salvation.ts`, entry `salvation-noahs-refuge` — body ends "(Genesis 8:20-22; 9:8-17)" but the array is exact string `scriptures: [ref("Genesis 6:8-22"), ref("Genesis 7:16"), ref("Hebrews 11:7"), ref("Genesis 9:8-17")]` — no `ref("Genesis 8:20-22")` (Noah's altar, cited inline).
3. **Bare chapter-level citation:** `content/biblical-atlas/chapters/salvation.ts`, section "Noah's refuge" — exact string `(Genesis 6; Hebrews 11:7)` — "Genesis 6" cites a whole chapter where the explorer gives the precise span (Genesis 6:8-22). Loose but not wrong; inherited from manuscript import.
4. **Range-punctuation duplication:** pack Foundational Scripture list contains both en-dash and hyphen forms of the same refs (lines: `- Genesis 9:8–17 (KJV)` and `- Genesis 9:8-17 (KJV)`; `- 1 Peter 3:18–22 (KJV)` and `- 1 Peter 3:18-22 (KJV)`) because the chapter module uses en-dashes and the explorer hyphens. Cosmetic; same defect class as TR-09 #4.
5. **Romans 5:9 quoted fragment drops "now"** — recorded in Quotation verification #3 (substantive minor variance; filed there rather than duplicated here).
6. **Cross-references verified — none broken:** all `relatedTimelineEventIds` used by this area (`tl-03-the-fall`, `tl-05-noah-preservation`, `tl-14-cross-resurrection`, `tl-15-ascension-priesthood`, `tl-18-new-creation`) exist in `content/biblical-atlas/timeline.ts`; all `relatedChapterIds` (`ev-atlas-03-covenants-of-god`, `ev-atlas-04-the-blood`, `ev-atlas-05-priesthood`, `ev-atlas-07-salvation`, `ev-atlas-08-kingdom-of-god`) exist in the theme→chapter map and `gallery.ts`.
7. No typos or grammar defects found in the area's verbatim text ("stedfast" is KJV spelling inside the quotation — correct).

## PROPOSED refinements (pending review)

- **P-10-1 · PROPOSED — PENDING REVIEW.** Restore the omitted word in the Romans 5:9 quotation: 'Being **now** justified by his blood, we shall be saved from wrath through him.' Rationale: the span is quotation-marked, so it should be verbatim KJV; "now" also carries the completed-standing point the note's own gloss makes. Scripture basis: Romans 5:9 (KJV).
- **P-10-2 · PROPOSED — PENDING REVIEW.** Table Refuge row: align to KJV pronoun ("who have fled for refuge to lay hold upon the hope set before us") or add quotation marks with the adaptation made visible. Rationale: the cell is word-for-word KJV except who→We, which reads as a quote without being one. Scripture basis: Hebrews 6:18 (KJV).
- **P-10-3 · PROPOSED — PENDING REVIEW.** Table Preservation row: un-fuse the conflated rendering, e.g. "Kept by the power of God through faith unto salvation (1 Peter 1:5); eternal life, never perishing (John 10:28)". Rationale: "unto eternal life" is not 1 Peter 1:5's wording; the fusion is invisible under a dual citation. Scripture basis: 1 Peter 1:5; John 10:28 (KJV).
- **P-10-4 · PROPOSED — PENDING REVIEW.** Table Inheritance row: mark the elision ("An inheritance incorruptible, …, reserved in heaven") or restore "and undefiled, and that fadeth not away". Rationale: silent mid-verse elision in near-verbatim text. Scripture basis: 1 Peter 1:4 (KJV).
- **P-10-5 · PROPOSED — PENDING REVIEW.** Harmonise the chapter subtitle with the explorer's ("From the Ark of Noah to the refuge of Christ") or append a qualifier. Rationale: the safeguard says the title is never presented as an explicit biblical title; the explorer already models the safer wording. Note: `chapters/salvation.ts` is importer-generated — the change belongs upstream (manuscript/importer) at the reviewer's direction. Scripture basis: none direct (doctrinal-safeguard consistency; cf. Hebrews 6:18 "fled for refuge").
- **P-10-6 · PROPOSED — PENDING REVIEW.** Add `ref("Genesis 8:20-22")` to `salvation-noahs-refuge.scriptures`. Rationale: body cites it inline; array should carry every inline citation. Scripture basis: Genesis 8:20-22 (KJV — altar after deliverance).

No changes made; all await reviewer decision.

## Artwork & resources

- **Plate 07** — `image17.jpg`, gallery id `atlas-plate-07`, "Atlas plate 07 — Salvation", registered to chapter `ev-atlas-07-salvation`, classification **illustrative-typology**, corrections: **none registered** (matches the pack table). Gallery/chapter caption: "Revised salvation illustration: Christ as the Ark is a teaching analogy; the anchor belongs within the heavenly veil. Salvation does not guarantee freedom from present suffering." `artworkState: "pending-review"` (chapter module). The caption carries all three area boundaries (analogy-not-title; anchor within veil; no immunity promise).
- **Dependency note (listed, not resolved):** plate 07's caption asserts "the anchor belongs within the heavenly veil" — if the artwork shows an anchor, its containment within the veil is governed by the same V4 rule as `corr-anchor-within-veil` (TR-08, plate 05). No correction is registered against plate 07; whether the image itself depicts the anchor correctly is a visual-inspection question for the reviewer, not verifiable from text.
- Pack "Proposed correction": "None proposed by the agent." — consistent with this review: teaching text verified sound; findings above are minor-variance/metadata level.
- External resources (chapter module): `https://www.biblegateway.com/` (Scripture reading), `https://www.echoesandvisions.com/` (further teaching).

## Evidence appendix (URLs + dates)

KJV text retrieved 2026-12-18 via bible-api.com (UA-header recipe), cached `/tmp/kjv-cache-b.json`:
- https://bible-api.com/genesis+6:5-13?translation=kjv (2026-12-18)
- https://bible-api.com/genesis+6:8-22?translation=kjv (2026-12-18)
- https://bible-api.com/Genesis+7:16?translation=kjv (2026-12-18)
- https://bible-api.com/genesis+8:11-12?translation=kjv (2026-12-18)
- https://bible-api.com/genesis+8:20-22?translation=kjv (2026-12-18)
- https://bible-api.com/Genesis+9:8-17?translation=kjv (2026-12-18)
- https://bible-api.com/hebrews+11:7?translation=kjv (2026-12-18)
- https://bible-api.com/1+Peter+3:18-22?translation=kjv (2026-12-18)
- https://bible-api.com/1peter+3:20?translation=kjv (2026-12-18)
- https://bible-api.com/1+Peter+1:3-5?translation=kjv (2026-12-18)
- https://bible-api.com/hebrews+6:13-20?translation=kjv (2026-12-18)
- https://bible-api.com/Hebrews+6:18?translation=kjv (2026-12-18)
- https://bible-api.com/genesis+22:16-18?translation=kjv (2026-12-18)
- https://bible-api.com/john+10:28?translation=kjv (2026-12-18)
- https://bible-api.com/John+9:1-3?translation=kjv (2026-12-18)
- https://bible-api.com/romans+3:23?translation=kjv (2026-12-18)
- https://bible-api.com/romans+3:22?translation=kjv (2026-12-18)
- https://bible-api.com/romans+5:9?translation=kjv (2026-12-18)
- https://bible-api.com/romans+6:14?translation=kjv (2026-12-18)
- https://bible-api.com/romans+6:23?translation=kjv (2026-12-18)
- https://bible-api.com/romans+8:1?translation=kjv (2026-12-18)
- https://bible-api.com/Romans+8:18-25?translation=kjv (2026-12-18)
- https://bible-api.com/ephesians+1:7?translation=kjv (2026-12-18)
- https://bible-api.com/ephesians+2:1-3?translation=kjv (2026-12-18)
- https://bible-api.com/ephesians+2:8-10?translation=kjv (2026-12-18)
- https://bible-api.com/colossians+1:13-14?translation=kjv (2026-12-18)
- https://bible-api.com/colossians+1:20-22?translation=kjv (2026-12-18)
- https://bible-api.com/hebrews+7:25?translation=kjv (2026-12-18)
- https://bible-api.com/galatians+5:16?translation=kjv (2026-12-18)
- https://bible-api.com/1john+3:2?translation=kjv (2026-12-18)
- https://bible-api.com/2corinthians+6:2?translation=kjv (2026-12-18)
- https://bible-api.com/hebrews+3:7-8?translation=kjv (2026-12-18)

Inputs: pack `docs/biblical-atlas/review-pack/TR-10-the-ark-of-salvation.md` (content checksum `4a643eb76ffe5dab`); the two named modules; `docs/biblical-atlas/review-pack/manuscript-excerpts.json` (master docx sha256 `aa2a5eda30489a46…`); `content/biblical-atlas/gallery.ts` (plate 07, lines 164-177); `content/biblical-atlas/timeline.ts`; `docs/biblical-atlas/review-pack/artwork-inspection.md`. Method: normalised-substring comparison; verdicts EXACT / MINOR-VARIANCE / MISMATCH / UNVERIFIABLE; no content files modified.
