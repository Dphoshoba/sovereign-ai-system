# TR-14 — The Rod of His Strength (epilogue) · REVIEW FINDINGS (analysis only)

**Prepared:** 2026-12-18 (ACDT) · **Analyst:** automated review subagent · **Status of content:** draft/unverified · **Programme:** production HOLD
**Decision owner:** David George (designated authorial reviewer — assignment pending explicit confirmation). This file records NO approval; the pack decision block remains open (pack notes a decision is needed on the synthesis chain itself, B1).
**Sources examined:** `content/biblical-atlas/explorers/rod-of-his-strength.ts` (sha256/16 `0ba5faaaa7e0d5bc` — MATCHES pack) · rendering components `components/biblical-atlas/ThemeExplorerView.tsx`, `RodOfStrengthDiagram.tsx`, `AnchorVeilDiagram.tsx` · `content/biblical-atlas/resources.ts` (EPILOGUE_RESOURCE_COLLECTION) · pack `TR-14-the-rod-of-his-strength-epilogue.md` · `manuscript-excerpts.json` (area TR-14, keyword "Psalm 110").
**KJV source:** bible-api.com `?translation=kjv`, cached `/tmp/kjv-cache-c.json`, fetched 2026-12-18.

Boundary check summary: all TR-14 boundaries HOLD.
- Psalm 110:1–7 foundational: vv.1–6 used; quotations EXACT (v.7 unused — no issue).
- Christ enthroned / present reign in the midst of enemies / rod = royal authority: present (`rod-enthroned`, `rod-the-rod`, `rod-progressive-subjection`).
- Holy Spirit a DIVINE PERSON, never impersonal force: explicit in `rod-spirit-promise` body, provision-set note, qualifications[1], and diagram zone label.
- Spirit's liberating/empowering/transforming ministry: `rod-spirit-application`, `rod-liberation`, `rod-willing-people`.
- Gospel reaching the nations / sovereign authority over earthly rulers / eventual subjection of every enemy: `rod-willing-people`, `rod-nations-and-kings`, `rod-progressive-subjection`, `rod-consummation`.
- **CRITICAL — rod↔Spirit identification as THEOLOGICAL SYNTHESIS, never an explicit lexical definition in Psalm 110: label verified present verbatim (see Classification audit).**
- Threefold movement (accomplished / administered / consummated) preserved: progression "Redemption in three movements", comparison table, provision set `rod-threefold-framework` — Past (Hebrews 9:26; John 19:30) / Present (Hebrews 7:25; John 16:13-15; Acts 2:33; Colossians 1:13) / Future (Hebrews 9:28; 1 Corinthians 15:24-28; Revelation 21:3-5).
- No suffering-ceased implication (`rod-liberation` + qualifications[3]); no coercive conquest (`rod-willing-people` + qualifications[4]).
No boundary violations found. Findings below are quotation-hygiene, citation-scope, one positional-reference defect, and low-severity unlabelled-synthesis candidates.

## Quotation verification

Pack↔module verbatim spot-checks (exact substring, ≥3 required): 11/11 OK, including the Psalm 110:1 quotation, the full rod↔Spirit synthesis sentences (entry body AND qualifications), the Acts 2:33 ellipsis quotation, "divine Person… never… impersonal force", the no-coercion sentence, the Psalm 110:3 quotation, the heavenly-Zion synthesis sentence, the Ark-of-Salvation disclaimer, and "depicted in the diagram below with the anchor inside the veil".

| # | Text (as implemented) | Cited ref | KJV comparison | Verdict |
|---|---|---|---|---|
| Q20 | 'The LORD said unto my Lord, Sit thou at my right hand, until I make thine enemies thy footstool' (`rod-enthroned`) | Psalm 110:1 | verbatim | **EXACT** |
| Q21 | 'out of Zion' (`rod-heavenly-zion`) | Psalm 110:2 | verbatim fragment | **EXACT** |
| Q22 | 'mount Sion, the city of the living God, the heavenly Jerusalem' (`rod-heavenly-zion`) | Hebrews 12:22-24 | KJV: "mount Sion, **and unto** the city of the living God, the heavenly Jerusalem" | **EXACT** (elision-only per protocol) — but the dropped "and unto" is **unmarked** (no ellipsis) inside quote marks; quotation-hygiene note |
| Q23 | 'The LORD shall send the rod of thy strength out of Zion: rule thou in the midst of thine enemies' (`rod-the-rod`) | Psalm 110:2 | verbatim | **EXACT** |
| Q24 | 'The LORD hath sworn, and will not repent, Thou art a priest for ever after the order of Melchizedek' (`rod-priesthood`) | Psalm 110:4 | verbatim | **EXACT** |
| Q25 | 'I will pour out my spirit upon all flesh' (`rod-spirit-promise`) | Joel 2:28 | verbatim | **EXACT** |
| Q26 | 'this Jesus hath God raised up… and having received of the Father the promise of the Holy Ghost, he hath shed forth this, which ye now see and hear' (`rod-spirit-promise`) | cited "Acts 2:33" | Wording verbatim across **Acts 2:32–33**: "This Jesus hath God raised up" is **v.32**; the rest is v.33 | **EXACT wording / CITATION-SCOPE DEFECT** — ellipsis correctly marks the jump, but the citation "(Acts 2:33)" (and the entry's `scriptures` array) should read Acts 2:32–33 |
| Q27 | 'Thy people shall be willing in the day of thy power, in the beauties of holiness' (`rod-willing-people`) | Psalm 110:3 | verbatim | **EXACT** |
| Q28 | 'the weapons of our warfare are not carnal' (`rod-willing-people`) | 2 Corinthians 10:3-4 | verbatim (v.4) | **EXACT** |
| Q29 | 'the prince of the kings of the earth' (`rod-nations-and-kings`) | Revelation 1:5 | verbatim | **EXACT** |
| Q36 | 'It is finished' (comparison table, Past row) | John 19:30 | verbatim | **EXACT** |
| Q39 | "zealous of good works" (`rod-willing-people`) | Titus 2:14 | verbatim phrase ("a peculiar people, zealous of good works") | **EXACT** |
| Q31 | "He is able to save them to the uttermost that come unto God by him, seeing he ever liveth to make intercession" (`rod-priesthood`, unquoted) | Hebrews 7:25 | KJV adds "also" ("able **also** to save") and ends "…intercession **for them**" | **EXACT** (elision-only) — near-verbatim without quote marks; consider quotes+ellipsis or recast |
| Q32 | "in whom we have redemption through His blood, the forgiveness of sins" (`rod-liberation`, unquoted) | Colossians 1:13-14 | KJV: "…**even** the forgiveness of sins" | **EXACT** (elision-only) |
| Q33 | "God hath made that same Jesus both Lord and Christ" (`rod-enthroned`, unquoted) | Acts 2:36 | KJV inserts "whom ye have crucified" | **EXACT** (elision-only, unmarked) |
| Q30 | "We have fled for refuge to lay hold upon the hope set before us" (`rod-refuge-ark`, unquoted) | Hebrews 6:18 | KJV: "**who** have fled for refuge…" | **MINOR-VARIANCE** — "We" for KJV "who" |
| Q34 | "set down at the right hand of the throne of the Majesty" (`rod-enthroned`, unquoted composite) | Hebrews 12:2; 8:1 | Hebrews 12:2 = "set down at the right hand of the throne **of God**"; Hebrews 8:1 = "set **on** the right hand of the throne of **the Majesty** in the heavens" | **MINOR-VARIANCE** — composite of the two cited verses; both refs cited, so defensible; note for reviewer |
| Q35 | "Christ appeared once to put away sin by the sacrifice of Himself" (table, Past row, unquoted) | Hebrews 9:26 | KJV: "…now **once in the end of the world hath he** appeared to put away sin by the sacrifice of himself" | **MINOR-VARIANCE** — reordered/recast summary; content accurate |
| Q40 | "offering spiritual sacrifices acceptable to God by Jesus Christ" (`rod-willing-people`, unquoted) | 1 Peter 2:5 | KJV: "**to offer up** spiritual sacrifices, acceptable to God by Jesus Christ" | **MINOR-VARIANCE** (one-word recast) |
| Q08 | "Christ shall appear the second time without a sin unto salvation" (`rod-consummation`, unquoted) | Hebrews 9:28 | KJV: "…**without sin** unto salvation" | **MINOR-VARIANCE** — "without **a** sin" is not KJV wording (also flagged in TR-12 findings) |
| Q37 | "At His right hand He strikes through kings in the day of His wrath and judges among the heathen" (`rod-nations-and-kings`, unquoted paraphrase) | Psalm 110:5-6 | KJV v5: "**The Lord at thy right hand shall** strike through kings in the day of his wrath"; v6: "**He shall judge** among the heathen…" | **PARAPHRASE — precision flag**: KJV places "The Lord **at thy right hand**" as the subject who **shall** strike (future); the module's "At His right hand He strikes" shifts the right-hand relation and moves future judgment to present tense. Not a quotation, but the closest-to-verbatim sentence in the entry; recommend review (see PROPOSED #3) |
| Q38 | "The kings of the earth set themselves against the LORD and His Anointed… He that sitteth in the heavens laughs, yet has He set His King upon His holy hill of Zion, and the Son is given the nations for an inheritance" (`rod-nations-and-kings`, condensed paraphrase) | Psalm 2:2-8 | KJV vv.2,4,6,8 — all clauses traceable ("heathen" rendered "nations"; "Yet have I set my king" rendered "yet has He set His King") | **EXACT** (elision-only condensation; person shifts normal in paraphrase) |
| Q41 | "The Spirit of truth guides into all truth, receives of Christ's and shews it, and glorifies Christ" (`rod-spirit-application`, summary) | John 16:13-14 | KJV v13 "he will guide you into all truth"; v14 "He shall glorify me: for he shall receive of mine, and shall shew it unto you" | **PARAPHRASE** — content accurate |
| Q42 | "Christ binds the strong man and spoils his goods" (`rod-liberation`, summary) | Matthew 12:28-29 | KJV v29 "…except he first bind the strong man? and then he will spoil his house" ("spoil his goods" earlier in v29) | **PARAPHRASE** — content accurate |

No MISMATCH. No UNVERIFIABLE quotations. Verse ranges themselves were machine-checked previously (`content/biblical-atlas/sources/kjv-versification.json`, present, 9,633 bytes) — not redone here per instructions.

## Contextual relevance (load-bearing references)

1. **Psalm 110:1–7 (foundational chain)** — v1 throne/session (quoted EXACT; applied to Christ via Acts 2:33-36, which is Peter's own use); v2 rod out of Zion + rule amid enemies (quoted EXACT; the module refuses to define the rod lexically and says so); v3 willing people (quoted EXACT; anti-coercion gloss sound); v4 priestly oath (quoted EXACT; united with v1 in one Person — the classic reading, NT-warranted via Hebrews); vv5–6 judgment among the nations — used, but see Q37 precision flag on v5's syntax. Overall: no stretch; the psalm is used along the grain of its NT reception (Matthew 22:41-46; Acts 2:34-36; Hebrews 1:13; 5:5-10; 7:11-28 — all named in the entry `application`).
2. **Acts 2:33 (+2:32, 2:36)** — Pentecost outpouring as the exalted Christ's act; underwrites both the rod↔Spirit synthesis and the Spirit's personhood. On point; citation-scope defect noted (Q26).
3. **Hebrews 12:22–24** — "mount Sion… the heavenly Jerusalem… Jesus the mediator of the new covenant"; used to read Psalm 110's Zion as heavenly Zion **with the synthesis explicitly labelled and the psalm's silence acknowledged** ("Psalm 110 itself names Zion without defining which"). This is the model handling the boundaries require. On point.
4. **John 16:7–15** — Spirit convicts/teaches/glorifies Christ, receives what is Christ's; supports "administered redemption". On point (summary form, content accurate).
5. **1 Corinthians 15:24–28 + Revelation 20:14; 21:3–5 + Hebrews 9:28** — consummation chain: enemies subdued → death destroyed → kingdom delivered up → new creation → appearing "without sin". On point; "delivered up, not lost" gloss flagged in Classification audit.
6. **Revelation 19:15** — "he shall rule them with a rod of iron" (KJV) cited as intertextual resonance for the rod's royal authority; the module says Revelation "speaks of Him ruling the nations with a rod of iron" — accurate (v15 context is "smite the nations"). On point; no lexical-identity claim made.

## Classification audit

**MANDATORY rod↔Spirit synthesis label — VERIFIED PRESENT (exact strings, spot-checked by substring):**
- Entry `rod-rod-spirit-synthesis` body: `That identification — the rod with the Holy Spirit's execution of Christ's authority — is a theological synthesis drawn from these passages. It is NOT an explicit definition in Psalm 110, and is presented as interpretation, never as the psalm's plain wording.` ✔
- `qualifications[0]`: `The identification of the rod with the Holy Spirit's execution of Christ's authority is a theological synthesis of Acts 2:33, Matthew 12:28 and John 16:7-15 — NOT an explicit definition in Psalm 110, and labelled as interpretation wherever it appears.` ✔
- `rod-the-rod` body: `Psalm 110 does not explicitly define the rod, and the atlas does not present any definition as the psalm's own words.` ✔
- Component-level: `RodOfStrengthDiagram.tsx` figcaption (`the rod's identification with the Spirit's ministry is a theological synthesis, not an explicit definition in the psalm`) and rod-zone bullet (`Present-age execution through the Holy Spirit's ministry — a theological synthesis, labelled as such`). ✔
- Heavenly-Zion synthesis likewise labelled (entry body + qualifications[6]). ✔

| Item | Classification | Assessment |
|---|---|---|
| `rod-heavenly-zion` | theological-interpretation | **Correct.** |
| `rod-rod-spirit-synthesis` | theological-interpretation | **Correct.** |
| `rod-spirit-application` | theological-interpretation | **Correct.** |
| `rod-progressive-subjection` | theological-interpretation | **Correct** ("progressive" is synthesis; labelled). |
| Comparison table + provision set `rod-threefold-framework` | theological-interpretation | **Correct.** |
| `rod-refuge-ark` | illustrative-typology | **Correct**, with in-body disclaimer ("'Ark of Salvation' remains an illustrative analogy, not a formal biblical title for Christ"). |
| `rod-enthroned`, `rod-spirit-promise`, `rod-liberation`, `rod-willing-people`, `rod-nations-and-kings`, `rod-consummation` | explicit-scripture | Mostly appropriate (direct quotation/quotation-grounded). Borderline interpretive sentences inside these entries are listed below. |
| `rod-the-rod` | explicit-scripture | **Borderline** — the entry quotes Psalm 110:2 verbatim and disclaims any definition, but asserts "The rod is **the emblem of His royal authority** exercised among enemies" and links Revelation 19:15. That emblem-reading is itself a (modest, mainstream) interpretation. The immediate disclaimer mitigates; reviewer may prefer theological-interpretation or a gloss marker. Listed, not resolved. |

**Unlabelled-synthesis candidates (low severity; listed, never resolved):**
1. `rod-the-rod`: "the emblem of His royal authority exercised among enemies" (interpretive definition; disclaimed in the next sentence).
2. `rod-priesthood`: "The throne of verse 1 and the priesthood of verse 4 are united in one Person" (Christological synthesis — NT-warranted via Acts 2/Hebrews, but a synthesis statement inside an explicit-scripture entry).
3. `rod-willing-people`: "the Spirit's work makes a people zealous of good works (Titus 2:14)" — Titus 2:14 attributes the zealous people to **Christ** ("Who gave himself for us… and purify unto himself a peculiar people, zealous of good works"); the Spirit-attribution is an unstated synthesis step.
4. `rod-consummation`: "the kingdom is delivered up, **not lost**" (clarifying inference beyond 1 Corinthians 15:24's wording).
5. `rod-nations-and-kings`: "every throne exists under His sovereign authority, whether acknowledged or not" (generalisation; supported by the cited Daniel 2:44/Psalm 2, mild).

## Manuscript divergences

1. **Epilogue is newly developed, not manuscript text** — `ROD_PROVENANCE` states "Not manuscript text. Draft; unverified." and every entry is `origin: "newly-developed"`. Consistent with the supplied TR-14 excerpts (keyword "Psalm 110"), which contain ch.02 (prophetic witness: "Psalm 110 and Hebrews 7 reveal complementary dimensions of the Messiah") and ch.05 (priesthood: Melchizedek, Judah and the eternal order) — context, not epilogue source. No contradiction.
2. **Cross-reference UNVERIFIABLE from supplied excerpts** — `rod-refuge-ark` cites "(manuscript chapter 07)" for the 'Ark of Salvation' illustrative-analogy status. No ch.07 text appears in `manuscript-excerpts.json` for TR-14 (or TR-10, whose "salvation" excerpts also surface ch.01 only). The claim is plausible (ch.07 is "Salvation") but cannot be corroborated from the supplied excerpt evidence. Listed as UNVERIFIABLE — not asserted either way.
3. **Consistency with manuscript cautions** — the excerpts' ch.02 caution "Distinguish direct New Testament fulfillment from devotional parallels" and ch.05 caution "His precise identity should not be asserted beyond Scripture" (Melchizedek) are **honoured** by the epilogue's labelling discipline (synthesis labels; no Melchizedek identity claims beyond Psalm 110:4/Hebrews 7).
4. **Cross-pack duplication** — `rod-progressive-subjection` and `rod-consummation` appear verbatim in both TR-12 and TR-14 packs; any correction decided in one area must be propagated to the other (decision-coordination note, not a content defect).
5. **Pack formatting divergence** — the TR-14 pack renders the `rod-threefold-framework` provision set as a raw JSON dump (pack lines 199–229, `{"id": "rod-threefold-framework", …}`) instead of prose/table; the module itself is well-formed. Evidence-presentation defect only.

## Objective editorial defects

(File + exact string; NOT edited.)

1. **Positional reference false in the rendered app** — `content/biblical-atlas/explorers/rod-of-his-strength.ts`, entry `rod-refuge-ark`: exact string `depicted in the diagram below with the anchor inside the veil`. In `components/biblical-atlas/ThemeExplorerView.tsx` the `<RodOfStrengthDiagram />` renders at line 60–62, **before** the "Teaching entries" section (lines 104–116) — i.e. physically **above** the entry. The diagram's own Ark zone says "(Hebrews 6:19-20 — shown in the Zion zone **above**)" (`RodOfStrengthDiagram.tsx` line 83), confirming the entry's "below" is wrong. (Same pattern exists in `explorers/priesthood.ts` line 106 "The teaching diagram below…" — out of TR-14 scope, cross-reference only.)
2. **Citation scope** — `rod-of-his-strength.ts`, entry `rod-spirit-promise`: exact string `'this Jesus hath God raised up… and having received of the Father the promise of the Holy Ghost, he hath shed forth this, which ye now see and hear' (Acts 2:33)` — the first clause is Acts **2:32**; citation and `scriptures: [ref("Joel 2:28"), ref("Acts 2:33"), …]` should cover 2:32–33.
3. **Non-KJV wording** — entry `rod-consummation`: exact string `Christ shall appear the second time without a sin unto salvation (Hebrews 9:28)` — KJV reads "without sin".
4. **Systematic `scriptures`-array vs body-citation mismatch** (prefix/range false positives excluded; genuine cases):
   - body-cited but ABSENT from array: `rod-spirit-promise` → **Ephesians 4:30**; `rod-spirit-application` → **Jeremiah 31:33**; `rod-willing-people` → **1 Peter 2:5**; `rod-progressive-subjection` → **Acts 1:8**.
   - in array but never cited in body: `rod-the-rod` → Psalm 2:9, Matthew 28:18; `rod-heavenly-zion` → Psalm 2:6; `rod-priesthood` → Hebrews 7:20-28 (also redundant with Hebrews 7:25 in the same array), Hebrews 9:24; `rod-spirit-promise` → John 16:7; `rod-spirit-application` → Titus 3:5-6; `rod-liberation` → Romans 6:14, John 8:36; `rod-refuge-ark` → Genesis 7:16, 1 Peter 3:20; `rod-willing-people` → Acts 1:8 (mirrors the body gap above); `rod-nations-and-kings` → Daniel 2:44.
   - in-body range differs from array range: `rod-nations-and-kings` body "(Psalm 2:2-8)" vs array `ref("Psalm 2:1-9")`.
   (Array-only refs may be intentional "supporting" listings, but the body-cited/absent direction breaks body↔list reconciliation and the pack's "Foundational Scripture (as implemented)" lists.)
5. **Unmarked elisions inside quotation marks** — Q22 'mount Sion, the city of the living God, the heavenly Jerusalem' drops "and unto" with no ellipsis; Q33-style elisions are unquoted (acceptable). Quotation-hygiene note, low severity.
6. **Pack formatting** — raw JSON dump of the provision set (see Manuscript divergences #5).

## PROPOSED refinements (pending review)

All items: **PROPOSED — PENDING REVIEW**. Nothing applied; no content edited.

1. **PROPOSED — PENDING REVIEW.** Change the Acts citation in `rod-spirit-promise` (body + `scriptures` array) to **Acts 2:32–33**. Rationale: the quotation's first clause is v.32; citation must cover the quoted span. Scripture basis: Acts 2:32–33 (KJV).
2. **PROPOSED — PENDING REVIEW.** Correct "without **a** sin" → "without sin" in `rod-consummation` (or mark the sentence as paraphrase). Rationale: quasi-verbatim wording must match the declared translation. Scripture basis: Hebrews 9:28 (KJV).
3. **PROPOSED — PENDING REVIEW.** Recast the Psalm 110:5–6 sentence in `rod-nations-and-kings` to follow KJV syntax and future tense, e.g. "The Lord at His right hand shall strike through kings in the day of His wrath; He shall judge among the heathen" — or quote v5 exactly with the pronoun question flagged as interpretive. Rationale: the current "At His right hand He strikes" shifts the KJV's "The Lord at thy right hand" relation and turns future judgment present-tense; precision matters in the area where Psalm 110 is foundational. Scripture basis: Psalm 110:5–6 (KJV).
4. **PROPOSED — PENDING REVIEW.** Fix the positional reference in `rod-refuge-ark`: "depicted in the diagram below" → "depicted in the interactive diagram" (position-neutral) or "…above", matching `ThemeExplorerView.tsx` render order (and align `priesthood.ts` in its own review area). Rationale: objective mismatch with the rendered app. Scripture basis: n/a (Hebrews 6:19–20 content unaffected).
5. **PROPOSED — PENDING REVIEW.** Reconcile `scriptures` arrays with body citations (add Ephesians 4:30; Jeremiah 31:33; 1 Peter 2:5; Acts 1:8 where cited in body; drop or retain array-only refs by explicit convention, and remove the redundant Hebrews 7:20-28/7:25 duplication). Rationale: body↔list reconciliation; complete machine range-checking; pack Foundational-Scripture accuracy. Scripture basis: as per each reference (KJV).
6. **PROPOSED — PENDING REVIEW.** In `rod-willing-people`, attribute "zealous of good works" per Titus 2:14 to Christ's self-giving/purifying work, or label the Spirit-linkage as synthesis. Rationale: removes an unlabelled synthesis step inside an explicit-scripture entry. Scripture basis: Titus 2:14 (KJV).
7. **PROPOSED — PENDING REVIEW.** Mark "and unto" elision in Q22 with an ellipsis ('mount Sion, … the city of the living God, the heavenly Jerusalem') or quote fully. Rationale: quotation hygiene inside quote marks. Scripture basis: Hebrews 12:22 (KJV).
8. **PROPOSED — PENDING REVIEW.** Re-render the pack's provision-set section as prose/table instead of raw JSON. Rationale: reviewer-facing evidence legibility. (Pack generation, not module content.)

## Artwork & resources

- **Epilogue deliverables NOT supplied — registered honestly.** `content/biblical-atlas/resources.ts` `EPILOGUE_RESOURCE_COLLECTION` registers as `missingResource(...)`: `res-epilogue-manuscript` ("Not supplied as of 2026-12-17…"), `res-epilogue-illustration` (cinematic master illustration — the "Rod and Dove" artwork; "Not supplied as of 2026-12-17; must not be fabricated…"), `res-epilogue-poster`, `res-epilogue-pptx`, `res-epilogue-documentary`. Repo-wide filename search (2026-12-18) found **no** Rod/Dove, cinematic or panoramic image files anywhere. This matches the pack's B11 flag ("Epilogue deliverables missing… registered honestly, never fabricated").
- **Only real epilogue artefact: the in-app interactive diagram** — `res-epilogue-diagram` → `/biblical-atlas/explore/rod-of-his-strength`, implemented by `RodOfStrengthDiagram.tsx` (heavenly Zion / rod / Spirit-liberation / Ark refuge / nations zones; embeds `AnchorVeilDiagram.tsx` with the anchor inside the veil). The diagram preserves the safeguards (synthesis-labelled figcaption; "divine Person, never an impersonal force" zone; "no commission to coerce nations" bullet).
- **Content presuming artwork:** the only presumption found is `rod-refuge-ark`'s "depicted in the diagram below" — the diagram exists but renders **above** (defect #1). No module text presumes the cinematic artwork, poster, PPTX or documentary exists.
- Pack "Related artwork": "_No plate is registered to this area's chapters._" — consistent (explorer-only area; `AtlasThemeExplorer` has no illustrations field).

## Evidence appendix (URLs + dates)

All KJV fetches via `https://bible-api.com/<ref>?translation=kjv`, UA `Mozilla/5.0 (X11; Linux x86_64) curl/8.0`, **fetched 2026-12-18**, cached `/tmp/kjv-cache-c.json` (analysis date 2026-12-18 07:02 ACDT):
- https://bible-api.com/psalm+110:1-7?translation=kjv · https://bible-api.com/psalm+2:1-9?translation=kjv
- https://bible-api.com/acts+2:29-36?translation=kjv · https://bible-api.com/acts+5:3-4?translation=kjv · https://bible-api.com/acts+1:8?translation=kjv
- https://bible-api.com/joel+2:28?translation=kjv · https://bible-api.com/john+16:7-15?translation=kjv · https://bible-api.com/john+3:5-8?translation=kjv · https://bible-api.com/john+19:30?translation=kjv
- https://bible-api.com/hebrews+6:18-20?translation=kjv · https://bible-api.com/hebrews+7:20-28?translation=kjv · https://bible-api.com/hebrews+8:1?translation=kjv · https://bible-api.com/hebrews+8:10?translation=kjv · https://bible-api.com/hebrews+9:24-28?translation=kjv · https://bible-api.com/hebrews+10:12-13?translation=kjv · https://bible-api.com/hebrews+12:2?translation=kjv · https://bible-api.com/hebrews+12:22-24?translation=kjv
- https://bible-api.com/1+corinthians+15:24-28?translation=kjv · https://bible-api.com/2+corinthians+10:3-4?translation=kjv
- https://bible-api.com/ephesians+1:20-23?translation=kjv · https://bible-api.com/ephesians+4:30?translation=kjv · https://bible-api.com/colossians+1:13-14?translation=kjv
- https://bible-api.com/jeremiah+31:33?translation=kjv · https://bible-api.com/titus+2:14?translation=kjv · https://bible-api.com/titus+3:5-6?translation=kjv · https://bible-api.com/1+peter+2:5?translation=kjv · https://bible-api.com/1+peter+3:20?translation=kjv
- https://bible-api.com/matthew+12:28-29?translation=kjv · https://bible-api.com/matthew+28:18-20?translation=kjv · https://bible-api.com/romans+6:14?translation=kjv · https://bible-api.com/john+8:36?translation=kjv
- https://bible-api.com/revelation+1:5?translation=kjv · https://bible-api.com/revelation+5:12-13?translation=kjv · https://bible-api.com/revelation+19:11-16?translation=kjv · https://bible-api.com/revelation+20:14?translation=kjv · https://bible-api.com/revelation+21:1-8?translation=kjv · https://bible-api.com/daniel+2:44?translation=kjv · https://bible-api.com/genesis+7:16?translation=kjv
- Repo evidence: `content/biblical-atlas/explorers/rod-of-his-strength.ts` (entries lines 89–245; qualifications 256–264; provenance 19–22); `components/biblical-atlas/ThemeExplorerView.tsx` (lines 57–62, 104–116); `components/biblical-atlas/RodOfStrengthDiagram.tsx` (lines 20–25, 38, 83); `components/biblical-atlas/AnchorVeilDiagram.tsx`; `content/biblical-atlas/resources.ts` (lines 260–317); pack `TR-14-the-rod-of-his-strength-epilogue.md` (lines 5–51, 195–231, 259–266); `manuscript-excerpts.json` areas.TR-14.
- Verification method: normalised substring matching (punctuation/capitalisation/elision ignored), scripts/results `/home/david/.hermes/cache/scratch/kjv_check2.py`, `/home/david/.hermes/cache/scratch/spot_checks.py`, `/home/david/.hermes/cache/scratch/recon.py`, `/tmp/kjv-verify-c.json`; checksums sha256/16 all MATCH; artwork file search: no Rod/Dove/panoramic files found (find, 2026-12-18).
