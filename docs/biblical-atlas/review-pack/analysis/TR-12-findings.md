# TR-12 — Present and future Kingdom realities · REVIEW FINDINGS (analysis only)

**Prepared:** 2026-12-18 (ACDT) · **Analyst:** automated review subagent · **Status of content:** draft/unverified · **Programme:** production HOLD
**Decision owner:** David George (designated authorial reviewer — assignment pending explicit confirmation). This file records NO approval; the pack decision block remains open.
**Sources examined:** `content/biblical-atlas/explorers/kingdom.ts` (sha256/16 `f5d24a4031e50786` — MATCHES pack) · `content/biblical-atlas/explorers/rod-of-his-strength.ts` (sha256/16 `0ba5faaaa7e0d5bc` — MATCHES pack) · pack `TR-12-present-and-future-kingdom-realities.md` · `manuscript-excerpts.json` (area TR-12, keyword "kingdom").
**KJV source:** bible-api.com `?translation=kjv`, cached `/tmp/kjv-cache-c.json`, fetched 2026-12-18.

Boundary check summary: all TR-12 boundaries HOLD — Christ reigns presently AND will consummate; present realities distinguished from future fulfilment ("the atlas does not collapse the 'already' into the 'not yet'"); Revelation 20 millennial positions presented as differing interpretations, none universally established (machine-pinned flag matches implemented text); no suffering-ceased implication in this area's text; no coercive-conquest claim. No violations found.

## Quotation verification

Pack↔module verbatim spot-checks (exact substring, ≥3 required): 4/4 OK — Revelation-20-variously sentence (kingdom.ts), 'until I make thine enemies thy footstool' + 1 Corinthians 15:25 sentence (rod-of-his-strength.ts), 'The last enemy…' sentence, already/not-yet sentence.

Entries in TR-12 scope: `kingdom-enthroned-christ`, `kingdom-consummation` (kingdom.ts); `rod-progressive-subjection`, `rod-consummation` (rod-of-his-strength.ts — shared with TR-14). The kingdom.ts already/not-yet **comparison table** is in TR-12's declared scope but is not reproduced in the pack; its quotations were verified anyway (Q12-2 below).

| # | Quoted/near-quoted text (as implemented) | Cited ref | KJV | Verdict |
|---|---|---|---|---|
| Q04 | 'until I make thine enemies thy footstool' (`rod-progressive-subjection`) | Psalm 110:1 | "…until I make thine enemies thy footstool." | **EXACT** |
| Q05 | 'for he must reign, till he hath put all enemies under his feet' | 1 Corinthians 15:25 | "For he must reign, till he hath put all enemies under his feet." | **EXACT** |
| Q06 | 'The last enemy that shall be destroyed is death' (`rod-consummation`) | 1 Corinthians 15:26 | "The last enemy that shall be destroyed is death." | **EXACT** |
| Q07 | 'that God may be all in all' | 1 Corinthians 15:28 | "…that God may be all in all." | **EXACT** |
| Q08 | "Christ shall appear the second time without a sin unto salvation" (`rod-consummation`, unquoted near-quote) | Hebrews 9:28 | "…and unto them that look for him shall he appear the second time **without sin** unto salvation." | **MINOR-VARIANCE** — "without **a** sin" is not KJV wording ("without sin"); "Christ shall appear" recasts "shall he appear". Unquoted, but reads quasi-verbatim; low severity, easy fix |
| Q02 | 'Thy kingdom come' (kingdom.ts comparison table — pack-omitted) | Matthew 6:10 | "Thy kingdom come." | **EXACT** |
| Q12-2 | "The kingdoms of this world become the kingdoms of the Lord" (table, Prayer row — pack-omitted) | Revelation 11:15 | "The kingdoms of this world are become the kingdoms of our Lord, and of his Christ…" | **MINOR-VARIANCE** — "become" vs "are become", "the Lord" vs "our Lord, and of his Christ"; unquoted descriptive cell, content supported |
| — | "Death and hell are cast into the lake of fire" (`rod-consummation`, unquoted) | Revelation 20:14 | "And death and hell were cast into the lake of fire…" | Paraphrase — content supported (tense shift only) |
| — | "God dwells with men, wipes away all tears, and makes all things new" | Revelation 21:3-5 | v3 "the tabernacle of God is with men"; v4 "And God shall wipe away all tears from their eyes"; v5 "Behold, I make all things new" | Paraphrase — content supported |
| — | "When all things are subdued, the Son Himself becomes subject to the Father" | 1 Corinthians 15:28 | "And when all things shall be subdued unto him, then shall the Son also himself be subject unto him that put all things under him…" | Paraphrase — content supported |

No MISMATCH; no UNVERIFIABLE quotations. (Revelation 20:1-6, 19:11-16, 21:1-8, Hebrews 10:12-13 are cited as support, not quoted.)

## Contextual relevance (load-bearing references)

1. **Psalm 110:1 ↔ 1 Corinthians 15:24-26 chain** (`rod-progressive-subjection`) — the psalm's "until… footstool" is explicitly read through Paul's "till he hath put all enemies under his feet"; this is the NT's own use of Psalm 110:1 (cf. 1 Corinthians 15:25; Hebrews 10:12-13 "from henceforth expecting till his enemies be made his footstool"). Directly on point; supports *present* reign with *future* completion — exactly the boundary required. No stretch.
2. **Revelation 20:1-6** (`kingdom-consummation`) — the thousand years. The entry names three readings (future earthly reign / present church age / symbolic completeness) "as interpretations in disagreement — none is presented as universally established". This is fair treatment of differing eschatologies per boundary. On point.
3. **1 Corinthians 15:24-28** (`rod-consummation`) — delivery of the kingdom to the Father and destruction of death. On point; the gloss "the kingdom is delivered up, **not lost**" is an interpretive clarification (see Classification audit).
4. **Hebrews 10:12-13** (support ref of `rod-progressive-subjection`) — one sacrifice, then expecting till enemies are made his footstool; reinforces the progressive/certain framing. On point (array-only; not quoted in body).
5. **Matthew 12:28 / Acts 1:8** (`rod-progressive-subjection`) — "the kingdom arrives with power in Christ's ministry… advances as the gospel is witnessed". Restrained: advance is by *witness*, not conquest — consistent with the no-coercion boundary. On point.

No stretched uses identified in TR-12.

## Classification audit

| Item | Classification | Assessment |
|---|---|---|
| `kingdom-enthroned-christ` | explicit-scripture | Appropriate; already/not-yet sentence tracks Matthew 6:10 + Colossians 1:13. |
| `kingdom-consummation` | theological-interpretation | **Correct** — the millennial-view enumeration is interpretation and is labelled; machine-pinned flag ("Revelation 20 positions presented as differing interpretations") matches the text verbatim. |
| `rod-progressive-subjection` | theological-interpretation | **Correct** — "progressive" is synthesis beyond the bare texts and is labelled. |
| `rod-consummation` | explicit-scripture | Mostly direct quotation, but contains one interpretive gloss: "the kingdom is delivered up, **not lost**" — "not lost" is a clarifying inference (against a possible misreading of 1 Corinthians 15:24), not the verse's wording. **Candidate unlabelled micro-synthesis (low severity)** — reviewer may prefer theological-interpretation or an explicit gloss marker. Listed, not resolved. |
| kingdom.ts comparison table (pack-omitted) | theological-interpretation | Correctly labelled. |

Unlabelled-synthesis list for this area: only the "not lost" gloss above.

## Manuscript divergences

1. **Provenance/expansion mismatch — `kingdom-consummation`** — entry is `origin: "manuscript"` with provenance "Master manuscript chapter 08, section 'The coming consummation'; EV-ATLAS-04 §10". Manuscript/chapter-module text reads only: "Christian traditions differ on the sequence of the millennium. The central certainty is…". The explorer **adds** the parenthetical enumeration "(for example, as a future earthly reign, as the present church age, or as a symbolic number of completeness), and these positions are identified here as interpretations in disagreement — none is presented as universally established" and changes the heading to "The coming consummation — and disputed sequences". The expansion is theologically safe and machine-pinned, but text marked `origin: manuscript` demonstrably contains newly-developed material. Listed, not resolved (provenance line does cite EV-ATLAS-04 §10 as co-source).
2. **Explorer enrichment** — `kingdom-enthroned-christ` adds "; Colossians 1:13" to the manuscript's "(Matthew 6:10)". Additive, no contradiction (also listed in TR-11 findings).
3. **Excerpt targeting gap** — both TR-12 manuscript excerpts (keyword "kingdom") surface **chapter 01 (Master Timeline)** text only; neither contains ch.08's "coming consummation"/"enthroned Christ" wording. Corroboration for this area's manuscript-origin text therefore rests on the TR-11 excerpts (which cut off at "The enthroned Christ") and the importer-generated chapter module. UNVERIFIABLE from the TR-12 excerpts as supplied.
4. **`rod-progressive-subjection` / `rod-consummation`** are `origin: "newly-developed"` — correctly not expected in the manuscript; no divergence. They are reproduced in BOTH the TR-12 and TR-14 packs (by-design overlap; decisions on the shared text should be coordinated to avoid conflicting corrections).

## Objective editorial defects

1. **Non-KJV wording in a quasi-verbatim sentence** — `content/biblical-atlas/explorers/rod-of-his-strength.ts`, entry `rod-consummation`, exact string: `Christ shall appear the second time without a sin unto salvation (Hebrews 9:28)` — KJV reads "without sin" (no article). Same string appears in the TR-12 and TR-14 packs.
2. **Body-cited reference absent from `scriptures` array** — `rod-of-his-strength.ts`, entry `rod-progressive-subjection`: body cites "(Acts 1:8)"; array is `[ref("Psalm 110:1"), ref("1 Corinthians 15:24-26"), ref("Matthew 12:28"), ref("Hebrews 10:12-13")]` — no Acts 1:8; conversely Hebrews 10:12-13 sits in the array uncited in the body.
3. **Pack-coverage gap** — the pack's stated scope is "Already/not-yet and consummation material from the kingdom explorer + epilogue", yet the kingdom.ts already/not-yet **comparison table** (with Revelation 11:15, Revelation 22:5, Colossians 1:13 citations) is not reproduced in the pack and its references (e.g. Revelation 11:15) are absent from the pack's Foundational Scripture list.
4. **Duplicate foundational-list entries (cosmetic)** — pack lists both `1 Corinthians 15:24-28 (KJV)` and `1 Corinthians 15:24-26 (KJV)` (overlapping ranges from two entries); harmless but noisy for checklist use.

## PROPOSED refinements (pending review)

All items: **PROPOSED — PENDING REVIEW**. Nothing applied.

1. **PROPOSED — PENDING REVIEW.** Align the Hebrews 9:28 sentence with KJV: "…shall he appear the second time without sin unto salvation" (or mark the sentence explicitly as paraphrase). Rationale: quasi-verbatim wording should match the declared translation (KJV) word-for-word. Scripture basis: Hebrews 9:28 (KJV).
2. **PROPOSED — PENDING REVIEW.** Add `ref("Acts 1:8")` to `rod-progressive-subjection.scriptures`. Rationale: body/list reconciliation; keeps range-checking complete. Scripture basis: Acts 1:8 (KJV).
3. **PROPOSED — PENDING REVIEW.** Re-run pack generation for TR-12 to include the kingdom.ts comparison table, or annotate the pack's scope note explaining its exclusion. Rationale: reviewers must see all in-scope implemented text before deciding.
4. **PROPOSED — PENDING REVIEW.** For `kingdom-consummation`, either reclassify `origin` to reflect the EV-ATLAS-04 §10 expansion (e.g. manuscript + newly-developed note in provenance) or move the enumerated millennial readings into a clearly-marked editorial expansion. Rationale: origin/provenance integrity — manuscript-origin records should be manuscript text. Scripture basis: Revelation 20:1-6 (the disputed text itself).
5. **PROPOSED — PENDING REVIEW.** Consider marking "the kingdom is delivered up, not lost" as an interpretive gloss (or reclassify the entry). Rationale: classification audit consistency. Scripture basis: 1 Corinthians 15:24, 28 (KJV).

## Artwork & resources

- Pack states "_No plate is registered to this area's chapters._" — consistent: TR-12's source files are explorers only (kingdom.ts, rod-of-his-strength.ts), and `AtlasThemeExplorer` has no illustrations field (lib/biblical-atlas/types.ts lines 348–369). Plate 08 belongs to the chapter (TR-11 scope).
- Epilogue deliverables (Rod & Dove cinematic artwork, panoramic illustration, poster, PPTX, documentary) are NOT supplied as real files; they are registered honestly as `missingResource(...)` in `content/biblical-atlas/resources.ts` (EPILOGUE_RESOURCE_COLLECTION). **No TR-12-scope text presumes their existence** — the two rod entries in this area contain no artwork references.
- The in-app interactive diagram (`RodOfStrengthDiagram.tsx`) exists as code; see TR-14 findings for the positional-reference defect.

## Evidence appendix (URLs + dates)

All KJV fetches via `https://bible-api.com/<ref>?translation=kjv`, UA `Mozilla/5.0 (X11; Linux x86_64) curl/8.0`, **fetched 2026-12-18**, cached `/tmp/kjv-cache-c.json` (analysis date 2026-12-18 07:02 ACDT):
- https://bible-api.com/psalm+110:1-7?translation=kjv
- https://bible-api.com/1+corinthians+15:24-28?translation=kjv
- https://bible-api.com/hebrews+9:24-28?translation=kjv
- https://bible-api.com/hebrews+10:12-13?translation=kjv
- https://bible-api.com/revelation+20:1-6?translation=kjv · https://bible-api.com/revelation+20:14?translation=kjv
- https://bible-api.com/revelation+21:1-8?translation=kjv · https://bible-api.com/revelation+19:11-16?translation=kjv
- https://bible-api.com/revelation+11:15?translation=kjv · https://bible-api.com/revelation+5:12-13?translation=kjv
- https://bible-api.com/matthew+6:10?translation=kjv · https://bible-api.com/matthew+12:28-29?translation=kjv
- https://bible-api.com/acts+1:8?translation=kjv · https://bible-api.com/acts+2:29-36?translation=kjv
- https://bible-api.com/colossians+1:13-14?translation=kjv
- Repo evidence: `content/biblical-atlas/explorers/kingdom.ts` (lines 39–51 table, 90–113 entries, 135–140 qualifications); `content/biblical-atlas/explorers/rod-of-his-strength.ts` (lines 222–245); pack `TR-12-present-and-future-kingdom-realities.md` (lines 4–22, 97–100); `manuscript-excerpts.json` areas.TR-12 (both excerpts = ch.01 text); `content/biblical-atlas/resources.ts` (lines 260–317); `lib/biblical-atlas/types.ts` (lines 348–369).
- Verification method: normalised substring matching (punctuation/capitalisation/elision ignored), scripts + results: `/home/david/.hermes/cache/scratch/kjv_check2.py`, `/tmp/kjv-verify-c.json`, `/home/david/.hermes/cache/scratch/recon.py`; checksums sha256/16 all MATCH.
