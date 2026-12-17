# TR-09 — The dwelling of God · Review findings

**Prepared:** 2026-12-18 (ACDT) · **Prepared by:** automated review agent (analysis only)
**Decision owner:** David George — nothing in this file records or implies approval; all items remain draft/unverified and AWAITING DECISION.
**Named source modules:** `content/biblical-atlas/chapters/dwelling-of-god.ts` (pack checksum `072a559af82441a1…`) and `content/biblical-atlas/explorers/dwelling.ts` (pack checksum `4d9e052451871ca8…`). Both opened in full.
**Scope note:** Range validity previously machine-checked via `kjv-versification.json` — not redone. KJV wording verified via bible-api.com (KJV) 2026-12-18; cache `/tmp/kjv-cache-b.json`.

**Pack spot-check (verbatim fidelity):** 5/5 quoted sentences from the pack matched the named modules as exact substrings (raw and normalised): "The atlas distinguishes God's omnipresence (never absent) from His manifested presence and covenant dwelling (particular, appointed, relational)." · "Solomon's Temple was a fixed earthly sanctuary, not an eternal building." · "This does not make believers divine by nature." · "Revelation 21:22 declares that God and the Lamb are the temple of the New Jerusalem." · "The glory filled the tabernacle (Exodus 40:34-38) and later the temple (2 Chronicles 5:11-14)." The pack's verbatim text is a faithful extract of both modules.

**Theological boundary check (all HELD — no violations found):**
- Required progression present and complete — explorer `progressions[0].steps` is exactly: Eden → Patriarchal encounters → Tabernacle → Temple → Christ → Believer → Church → New Jerusalem.
- Omnipresence distinguished from manifested dwelling: dedicated entry `dwelling-omnipresence-vs-manifestation` (labelled theological-interpretation) — "distinguishes God's omnipresence (never absent) from His manifested presence and covenant dwelling (particular, appointed, relational)"; supported by Psalm 139:7-10, Jeremiah 23:24 ("Do not I fill heaven and earth?"), 1 Kings 8:27.
- Revelation 21:22 preserved: `dwelling-city-without-temple` and chapter section "The city without a temple" — God and the Lamb ARE the temple of the New Jerusalem; Revelation 21:3 and 22:4 also carried.
- Individual temple (1 Corinthians 6:19-20) kept distinct from corporate habitation (Ephesians 2:19-22): entry heading itself says "individual and corporate distinguished"; qualification: "Indwelling does not make believers divine by nature."

## Quotation verification

Normalisation: case, punctuation, dashes and quote marks ignored; word-for-word comparison.

**A. Direct quotations (quotation-marked in implemented text):**

| # | Quoted text (location) | Cited ref | KJV (cited span) | Verdict | Notes |
|---|---|---|---|---|---|
| 1 | 'Whither shall I go from thy spirit?' — entry `dwelling-omnipresence-vs-manifestation` | Psalm 139:7-10 | v7: "Whither shall I go from thy spirit? or whither shall I flee from thy presence?" | **EXACT (fragment)** | Verbatim opening of verse 7. |
| 2 | 'let them make me a sanctuary; that I may dwell among them' — entry `dwelling-tabernacle-temple` | Exodus 25:8 | "And let them make me a sanctuary; that I may dwell among them." | **EXACT (fragment)** | Contiguous verbatim span; verse-initial "And" elided without ellipsis — standard quotation practice, no words altered. |

**B. Indirect renderings (NOT quotation-marked; presented as "announces that / declares / paraphrase").** Assessed for accuracy, not verbatim form:

| # | Implemented rendering (location) | Cited ref | KJV wording | Verdict | Notes |
|---|---|---|---|---|---|
| 3 | "the Word became flesh and dwelt among us" (chapter + explorer `dwelling-word-tabernacled`) | John 1:14 | "the Word **was made** flesh, and dwelt among us" | **MINOR-VARIANCE as rendering** (paraphrase) | "became" for "was made". Wording is inherited verbatim from the manuscript (see Manuscript divergences #2) — the module faithfully reproduces the manuscript's own paraphrase. Not presented as a quote. |
| 4 | "the individual believer's body is **a** temple of the Holy Ghost" (explorer `dwelling-spirit-and-church`) | 1 Corinthians 6:19-20 | "your body is **the** temple of the Holy Ghost" | **MINOR-VARIANCE as rendering** (paraphrase) | Article change the→a for generic application; not quotation-marked. |
| 5 | "the Church collectively is **a** habitation of God through the Spirit" (explorer + chapter) | Ephesians 2:19-22 | v22: "an habitation of God through the Spirit" | **MINOR-VARIANCE as rendering** (paraphrase) | a→an; not quotation-marked. |
| 6 | "God and the Lamb are the temple of the New Jerusalem" (explorer `dwelling-city-without-temple` + chapter) | Revelation 21:22 | "the Lord God Almighty and the Lamb are the temple of it" | **Compressed paraphrase — accurate** | Boundary content fully preserved (God + Lamb ARE the temple). |
| 7 | "The redeemed shall see His face" (both) | Revelation 22:4 | "And they shall see his face" | **Paraphrase — accurate** | |
| 8 | "heaven cannot contain God" (both) | 1 Kings 8:27 | "the heaven and heaven of heavens cannot contain thee" | **Paraphrase — accurate** | |
| 9 | "God delivered Israel to bring them to Himself" (both) | Exodus 19:4 | "how I bare you on eagles' wings, and brought you unto myself" | **Paraphrase — accurate** | |
| 10 | "angels ascending and descending upon the Son of Man" (both) | John 1:51 | "the angels of God ascending and descending upon the Son of man" | **Close paraphrase — accurate** | Capitalisation ignored per method. |
| 11 | "called it the house of God" (both) | Genesis 28:10-22 | v17 "this is none other but the house of God"; v19 "he called the name of that place Beth-el" | **Close paraphrase — accurate** | Beth-el = house of God; supported by vv17+19. |
| 12 | "In Him dwells all the fullness of the Godhead bodily" (both) | Colossians 2:9 | "For in him **dwelleth** all the **fulness** of the Godhead bodily" | **MINOR-VARIANCE as rendering** (modernised) | dwelleth→dwells, fulness→fullness; not quotation-marked, but reads close enough to a quote that a strict-KJV reader may notice. |
| 13 | "Revelation 21:3 announces the tabernacle of God with men" (explorer) | Revelation 21:3 | "the tabernacle of God is with men" | **Close paraphrase — accurate** | |
| 14 | "the cloud and fire signified divine guidance" (chapter) | cf. Exodus 40:34-38 | "the cloud of the LORD was upon the tabernacle by day, and fire was on it by night" | **Paraphrase — accurate** | Chapter section carries no inline citation for this clause; the furtherReading of the following section lists Exodus 40:34–38. |

No MISMATCH items; no UNVERIFIABLE items (every cited reference retrieved).

## Contextual relevance

Load-bearing references checked against full retrieved KJV context:
1. **Psalm 139:7-10 + Jeremiah 23:24 + 1 Kings 8:27** (omnipresence triad) — all three genuinely teach God's unrestricted presence ("If I ascend up into heaven, thou art there"; "Do not I fill heaven and earth?"; "heaven and heaven of heavens cannot contain thee"). The entry uses them for exactly that, then contrasts manifested appearances. Not stretched.
2. **Exodus 25:8 + 40:34-38** (tabernacle) — command to build ("that I may dwell among them") and glory-filling (vv34-35). Directly on point for "covenant dwelling (particular, appointed)". Not stretched.
3. **John 1:14 + John 2:19-22 + Colossians 2:9** (Christ stage) — "dwelt among us" (skēnoō, tabernacle language), "he spake of the temple of his body", "in him dwelleth all the fulness of the Godhead bodily". The Christ-as-true-tabernacle/temple step is textually grounded; the explorer's parenthetical "(tabernacled)" gloss is the standard lexical note on John 1:14. Not stretched.
4. **1 Corinthians 6:19-20 vs Ephesians 2:19-22** (Believer vs Church stages) — individual body-temple and corporate building/habitation respectively; the entry's claimed distinction is the texts' own scope. Not stretched.
5. **Revelation 21:3, 21:22, 22:4** (New Jerusalem) — tabernacle of God with men; no temple, for God Almighty and the Lamb are its temple; they shall see His face. Used precisely. Not stretched.
6. **John 1:51 with Genesis 28:10-22** — Jesus' ladder allusion applied to Himself as "the meeting point of heaven and earth": a typological reading, mainstream and textually invited by John 1:51 itself, but interpretive (see Classification audit). Mildly beyond the letter; flagged, not stretched to breaking.
7. **Genesis 12:6-8** — listed in `dwelling-bethel` scriptures but never used in the body (Abraham's altar near Bethel, v8, would support the plural "patriarchs"). Cited-but-unexploited reference; see defect 3.

No stretched uses beyond the flagged interpretive gloss in #6.

## Classification audit

| Unit | Label as implemented | Assessment |
|---|---|---|
| `dwelling-omnipresence-vs-manifestation` | theological-interpretation | Correct — the omnipresence/manifestation distinction is synthesis and is labelled. |
| `dwelling-eden` | explicit-scripture | "The guarded entrance anticipates, **as a teaching parallel**, the question of access to God" — the synthetic move is labelled in-text ("as a teaching parallel"). Good practice; classification acceptable. |
| `dwelling-bethel` | explicit-scripture | Genesis 28 + John 1:51 claims are explicit, but "directs attention to Himself as **the meeting point of heaven and earth**" is a typological gloss carried without a label inside an explicit-scripture entry. **Unlabelled synthesis (minor)** — listed, not resolved. |
| `dwelling-tabernacle-temple` | explicit-scripture | Mostly explicit with citations; "or a permanent limitation of God's presence" extends 1 Kings 8:27 interpretively, though the same sentence cites it — borderline, acceptable. |
| `dwelling-word-tabernacled` | explicit-scripture | "(tabernacled)" is traditional lexical material (Greek skēnoō) embedded unlabelled; parenthetical and standard — **minor**. |
| `dwelling-spirit-and-church` | explicit-scripture | "Two distinct truths are kept apart" and "This does not make believers divine by nature" are doctrinal guards (interpretive) inside an explicit entry; they safeguard rather than speculate — **minor**, listed. |
| `dwelling-city-without-temple` | explicit-scripture | First and last sentences explicit (Rev 21:3, 21:22, 22:4); middle sentence "The movement is from fellowship disrupted, through appointed sanctuary and incarnation, to indwelling and everlasting fellowship" is progression-synthesis inside an explicit-scripture entry — **minor unlabelled synthesis**, listed. |
| Chapter module sections | (no classification field in chapter format) | The manuscript-derived sections self-label their parallels ("as a teaching parallel" ×2). Labelling discipline for the chapter is carried by the explorer classifications and plate 06 caption. |

Unlabelled-synthesis list (all minor, none contradicting the boundaries): meeting-point gloss (`dwelling-bethel`); "(tabernacled)" lexical gloss; divine-nature guard sentence; progression-summary sentence (`dwelling-city-without-temple`).

## Manuscript divergences

Compared against `manuscript-excerpts.json` area TR-09 (keywords "dwelling" ×2, "tabernacle" ×1):
1. **Chapter module = manuscript text:** all seven sections of `chapters/dwelling-of-god.ts` match the "tabernacle" excerpt (manuscript chapter 06) essentially word-for-word — checked section by section (Presence and fellowship; Bethel; Tabernacle and Temple; The Word tabernacled; The Spirit and the Church; The city without a temple). No contradictions.
2. **Inherited KJV-adjacent paraphrase:** "the Word became flesh" (John 1:14, KJV "was made flesh") is present in the MANUSCRIPT excerpt itself — the modules inherit it, they did not introduce it. Listed so the reviewer decides once, at source, if desired.
3. **Explorer additions (consistent, not contradictory):** the Psalm 139:7 and Exodus 25:8 direct quotations; the omnipresence-vs-manifestation entry (with Jeremiah 23:24, 1 Kings 8:27); "individual and corporate distinguished" heading extension; "not … a permanent limitation of God's presence"; Revelation 21:3 reference. All strengthen the manuscript's own distinctions; provenance strings attribute them to EV-ATLAS-04 §8.
4. **Excerpt-set artefact (listed, not resolved):** two of the three TR-09 excerpts (keyword "dwelling") are master-timeline front-matter (eternal purpose, seven threads, shadow and substance) — not chapter 06 content. They neither contradict nor support the dwelling units; the chapter-06 comparison rests on the "tabernacle" excerpt.
5. **Omission check:** nothing in the "tabernacle" manuscript excerpt is missing from the implemented chapter module.

## Objective editorial defects

1. **Scripture reference missing book name:** `content/biblical-atlas/chapters/dwelling-of-god.ts`, section "From sanctuary to spiritual habitation", `furtherReading` — exact string `"reference": "40:34–38"`. Book name (Exodus) absent; the pack's Foundational Scripture list inherits it verbatim (pack line: `- 40:34–38 (KJV)`). Ambiguous bare reference; intended text is Exodus 40:34-38.
2. **Inline-cited reference absent from scriptures array:** `content/biblical-atlas/explorers/dwelling.ts`, entry `dwelling-tabernacle-temple` — body cites "(Exodus 19:4)" but the array is exact string `scriptures: [ref("Exodus 25:8"), ref("Exodus 40:34-38"), ref("2 Chronicles 5:11-14"), ref("1 Kings 8:27")]` — no `ref("Exodus 19:4")`.
3. **Cited-but-unused reference / heading-body mismatch:** `content/biblical-atlas/explorers/dwelling.ts`, entry `dwelling-bethel` — heading "Bethel and the patriarchs" (plural) and scriptures include `ref("Genesis 12:6-8")`, but the body covers only Jacob; Abraham (Genesis 12:8 altar near Bethel) is never mentioned.
4. **Range-punctuation inconsistency between paired modules:** chapter module uses en-dashes (exact string `"40:34–38"`, `"2 Chronicles 5:11–14"`, `"Ephesians 2:19–22"`) while the explorer module uses hyphens (exact string `ref("2 Chronicles 5:11-14")`, `ref("Ephesians 2:19-22")`). The pack's Foundational Scripture list consequently contains near-duplicate pairs (e.g. "2 Chronicles 5:11–14" and "2 Chronicles 5:11-14"). Cosmetic but objective; also affects TR-10 modules (see TR-10 findings).
5. **Cross-references verified — none broken:** all `relatedTimelineEventIds` used by this area (`tl-02-creation`, `tl-03-the-fall`, `tl-07-israel-patriarchs`, `tl-08-exodus`, `tl-10-david-kingdom`, `tl-12-incarnation`, `tl-16-pentecost-church`, `tl-18-new-creation`) exist in `content/biblical-atlas/timeline.ts`; all `relatedChapterIds` (`ev-atlas-06-dwelling-of-god`, `ev-atlas-09-paradise-restored`, `ev-atlas-10-jesus-christ-the-centre`) exist in the theme→chapter map (`timeline.ts` lines 27-32) and `gallery.ts`.
6. No typos or grammar defects found in the area's verbatim text ("tabernacled", "habitation" correct; KJV spellings inside quotes untouched).

## PROPOSED refinements (pending review)

- **P-09-1 · PROPOSED — PENDING REVIEW.** Supply the book name in the chapter module's furtherReading: "40:34–38" → "Exodus 40:34–38". Rationale: bare chapter:verse is ambiguous and propagates into the review pack; the section's subject fixes the intent beyond doubt. Scripture basis: Exodus 40:34-38 (glory filling the tabernacle). Note: `chapters/dwelling-of-god.ts` is importer-generated ("do not edit by hand") — the fix belongs in the importer run or the manuscript source, at the reviewer's direction.
- **P-09-2 · PROPOSED — PENDING REVIEW.** Add `ref("Exodus 19:4")` to `dwelling-tabernacle-temple.scriptures`. Rationale: the body quotes the verse's substance inline ("God delivered Israel to bring them to Himself (Exodus 19:4)"); the scriptures array should carry every inline citation. Scripture basis: Exodus 19:4.
- **P-09-3 · PROPOSED — PENDING REVIEW.** Either add one clause on Abraham's altar near Bethel to `dwelling-bethel` ("Abraham built an altar between Bethel and Hai, Genesis 12:8") or drop `ref("Genesis 12:6-8")` from its scriptures. Rationale: heading says "patriarchs"; only Jacob is discussed; the cited reference currently does no work. Scripture basis: Genesis 12:6-8.
- **P-09-4 · PROPOSED — PENDING REVIEW.** Mark the meeting-point gloss in `dwelling-bethel` as interpretive (e.g. "as the atlas reads John 1:51") or rely on the entry's existing wording "directs attention to" as sufficient signalling. Rationale: keeps the explicit-scripture label honest under the atlas's own classification discipline; the gloss is sound but typological. Scripture basis: John 1:51; Genesis 28:12-17.
- **P-09-5 · PROPOSED — PENDING REVIEW.** Harmonise verse-range punctuation (en-dash vs hyphen) across the chapter/explorer pair via the importer, so aggregated Scripture lists stop producing near-duplicates. Rationale: objective consistency; no doctrinal content affected.

No changes made; all await reviewer decision.

## Artwork & resources

- **Plate 06** — `image16.jpg`, gallery id `atlas-plate-06`, "Atlas plate 06 — The Dwelling of God", registered to chapter `ev-atlas-06-dwelling-of-god`, classification **theological-interpretation**, caption: "Author-selected Image 1: Solomon's Temple was a fixed earthly sanctuary, not a permanent or eternal dwelling." Chapter module `illustrations[0]` carries the same plate, `artworkState: "pending-review"`. Pack artwork table matches the registry (consistent — unlike TR-07/TR-08).
- **Open correction `corr-temple-fixed-sanctuary`** (artwork-inspection.md line 120): defect "Solomon's Temple must read as a fixed earthly sanctuary"; required correction "Never depict the Temple as a permanent or eternal dwelling of God (1 Kings 8:27)"; status **open**. Teaching text already carries the boundary ("a fixed earthly sanctuary, not an eternal building or a permanent limitation of God's presence"); per the V4 rule the caption does not correct the image — the visual itself must read correctly. Reviewer disposition (accept-caption-qualified / corrected-edition-required / reject) belongs to David George alone.
- Pack "Proposed correction": "Artwork correction required (B3); no teaching-text change proposed." — consistent with this review's findings (teaching text verified; defects found are metadata-level, listed above).
- External resources (chapter module): `https://www.biblegateway.com/` (Scripture reading), `https://www.echoesandvisions.com/` (further teaching).

## Evidence appendix (URLs + dates)

KJV text retrieved 2026-12-18 via bible-api.com (UA-header recipe), cached `/tmp/kjv-cache-b.json`:
- https://bible-api.com/psalms+139:7-10?translation=kjv (2026-12-18)
- https://bible-api.com/jeremiah+23:24?translation=kjv (2026-12-18)
- https://bible-api.com/1+Kings+8:27?translation=kjv (2026-12-18)
- https://bible-api.com/genesis+2:8-17?translation=kjv (2026-12-18)
- https://bible-api.com/genesis+3:1-24?translation=kjv (2026-12-18; Genesis 3:22-24 guarded-entrance span read within)
- https://bible-api.com/genesis+28:10-22?translation=kjv (2026-12-18)
- https://bible-api.com/genesis+12:6-8?translation=kjv (2026-12-18)
- https://bible-api.com/john+1:51?translation=kjv (2026-12-18)
- https://bible-api.com/john+1:14?translation=kjv (2026-12-18)
- https://bible-api.com/john+2:19-22?translation=kjv (2026-12-18)
- https://bible-api.com/colossians+2:9?translation=kjv (2026-12-18)
- https://bible-api.com/acts+2:1-4?translation=kjv (2026-12-18)
- https://bible-api.com/1+Corinthians+6:19-20?translation=kjv (2026-12-18)
- https://bible-api.com/ephesians+2:19-22?translation=kjv (2026-12-18)
- https://bible-api.com/revelation+21:3?translation=kjv (2026-12-18)
- https://bible-api.com/revelation+21:22?translation=kjv (2026-12-18)
- https://bible-api.com/Revelation+22:4?translation=kjv (2026-12-18)
- https://bible-api.com/exodus+19:4?translation=kjv (2026-12-18)
- https://bible-api.com/exodus+25:8?translation=kjv (2026-12-18)
- https://bible-api.com/exodus+40:34-38?translation=kjv (2026-12-18)
- https://bible-api.com/2+Chronicles+5:11-14?translation=kjv (2026-12-18)

Inputs: pack `docs/biblical-atlas/review-pack/TR-09-the-dwelling-of-god.md` (content checksum `8629fca9ecb93dd6`); the two named modules; `docs/biblical-atlas/review-pack/manuscript-excerpts.json` (master docx sha256 `aa2a5eda30489a46…`); `content/biblical-atlas/gallery.ts`; `content/biblical-atlas/timeline.ts`; `docs/biblical-atlas/review-pack/artwork-inspection.md`. Method: normalised-substring comparison; verdicts EXACT / MINOR-VARIANCE / MISMATCH / UNVERIFIABLE; no content files modified.
