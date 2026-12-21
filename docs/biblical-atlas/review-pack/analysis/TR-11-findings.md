# TR-11 — God's unchanging sovereignty · REVIEW FINDINGS (analysis only)

**Prepared:** 2026-12-18 (ACDT) · **Analyst:** automated review subagent · **Status of content:** draft/unverified · **Programme:** production HOLD
**Decision owner:** David George (designated authorial reviewer — assignment pending explicit confirmation). This file records NO approval; the decision block in the review pack remains open and must be completed only from the reviewer's explicit words.
**Sources examined:** `content/biblical-atlas/chapters/kingdom-of-god.ts` (sha256/16 `ffa6925c74e17e20` — MATCHES pack) · `content/biblical-atlas/explorers/kingdom.ts` (sha256/16 `f5d24a4031e50786` — MATCHES pack) · pack `docs/biblical-atlas/review-pack/TR-11-god-s-unchanging-sovereignty.md` · `manuscript-excerpts.json` (area TR-11, keyword "sovereign").
**KJV source:** bible-api.com `?translation=kjv`, cached `/tmp/kjv-cache-c.json`, fetched 2026-12-18.

Boundary check summary: all TR-11 theological boundaries HOLD (sovereignty never lost; delegated dominion affected by the fall; no legal transfer of ownership to Satan taught; Luke 4:5-6/Job 1:12 handled as permission narratives; no political/partisan coercion). No boundary violations found. Findings below are citation-completeness and cross-module consistency items.

## Quotation verification

Pack↔module verbatim spot-checks (exact substring, ≥3 required): 5/5 OK — sovereignty sentence, Satan's-limited-influence sentence, royal-promise sentence (both curly-apostrophe chapter form and straight-apostrophe explorer form), Psalm 103:19 quoted sentence.

| # | Quoted/near-quoted text (as implemented) | Cited ref | KJV (bible-api, 2026-12-18) | Verdict |
|---|---|---|---|---|
| Q01 | 'The LORD hath prepared his throne in the heavens; and his kingdom ruleth over all' (explorer `kingdom-sovereignty-and-stewardship`) | Psalm 103:19 | "The LORD hath prepared his throne in the heavens; and his kingdom ruleth over all." | **EXACT** |
| Q02 | 'Thy kingdom come' (explorer comparison table, Prayer row) | Matthew 6:10 | "Thy kingdom come. Thy will be done in earth, as it is in heaven." | **EXACT** |
| Q03 | "kingdom of priests" (explorer `kingdom-royal-promise`; chapter §The royal promise) | Exodus 19:6 | "And ye shall be unto me a kingdom of priests, and an holy nation." | **EXACT** (phrase) |
| Q04 | "Righteousness, peace and joy in the Holy Ghost" (explorer `kingdom-living`; chapter §Kingdom living) | Romans 14:17 | "…but righteousness, and peace, and joy in the Holy Ghost." | **EXACT** (elision-only: conjunctions "and…and" dropped; unquoted phrase) |
| Q05 | "Translated into the kingdom of the beloved Son" (comparison table, Believers row) | Colossians 1:13 | "…hath translated us into the kingdom of his dear Son…" | **MINOR-VARIANCE** — "beloved Son" vs KJV "his dear Son"; unquoted table cell (descriptive), low severity |
| — | Chapter teaching sections (§Sovereignty…, §The royal promise, §The kingdom revealed, §The enthroned Christ, §already revealed…) contain **no direct quotations** — paraphrase + parenthetical references only | — | — | n/a |
| — | "All authority belongs to Him" (chapter/explorer) | Matthew 28:18 | "All power is given unto me in heaven and in earth." | Paraphrase — content supported (note KJV "power" vs text "authority") |
| — | "His kingdom is not derived from this world" | John 18:36 | "My kingdom is not of this world… now is my kingdom not from hence." | Paraphrase — content supported |
| — | "Believers are transferred into the kingdom of the beloved Son" (chapter §already revealed) | Colossians 1:13 (implicit) | as Q05 | Paraphrase — same "beloved/dear" note as Q05 |

No MISMATCH; no UNVERIFIABLE quotations in this area.

## Contextual relevance (load-bearing references)

1. **Psalm 103:19** — used for "God's sovereignty was never lost". Directly on point (universal ruleth-over-all). No stretch.
2. **Genesis 1:26-28** — used for delegated dominion/stewardship. Directly on point (dominion given, not owned). No stretch.
3. **Luke 4:5-6 + Job 1:12** — used for "Satan's limited influence… does not explicitly teach that Adam legally transferred ownership". Contextually careful: Luke 4:5-6 records the *devil's claim* ("for that is delivered unto me") — the module does **not** endorse it as a divine statement of transferred ownership; Job 1:12 is a permission-and-limit narrative ("only upon himself put not forth thine hand"). Use is sound and matches the existing editorial flag; a one-line note in the entry that Luke 4:5-6 is the tempter's assertion (not narrator theology) would make the handling fully self-evident — see PROPOSED refinements.
4. **Matthew 12:28** — kingdom's arrival evidenced by Spirit-powered deliverance. Directly on point.
5. **Acts 2:29-36 / Matthew 28:18 / Matthew 6:10 / Colossians 1:13** — enthronement, present belonging + future fullness. On point; already/not-yet distinction preserved (fuller treatment sits in TR-12).

No stretched uses identified in TR-11.

## Classification audit

| Item | Classification (as implemented) | Assessment |
|---|---|---|
| `kingdom-sovereignty-and-stewardship` | explicit-scripture | Appropriate. The negative claim ("does not explicitly teach… legal transfer") is a statement about what Scripture explicitly says — a safeguard, not synthesis. |
| `kingdom-royal-promise` | explicit-scripture | Appropriate. "Melchizedek unites kingship and priesthood" is explicit in Genesis 14:18 (king of Salem + priest of the most high God); "in the biblical pattern" is a mild generalisation — acceptable, but the sentence is borderline synthesis-adjacent; note for reviewer. |
| `kingdom-revealed`, `kingdom-enthroned-christ` | explicit-scripture | Appropriate; claims track cited texts. |
| `kingdom-living` | practical-application | Appropriate; includes anti-prosperity/anti-partisan safeguard. |
| Comparison table "Present kingdom realities and future consummation — distinguished" | theological-interpretation | Correctly labelled. **Note:** this table is TR-12-scope material ("already/not-yet") but is reproduced in **neither** the TR-11 nor the TR-12 pack — see Manuscript divergences / pack-coverage note. |
| Chapter 08 teaching sections | (no per-section classification in chapter schema) | Module carries no classification field for chapter sections; safeguards live in explorer `qualifications`. Acceptable per schema; noted. |

Unlabelled-synthesis scan: none material. Explorer `qualifications` array pins all four TR-11 boundaries explicitly.

## Manuscript divergences

(Listed, never resolved.)

1. **Explorer enrichment beyond manuscript** — manuscript ch.08 "The royal promise" carries only "(Exodus 19:6)"; explorer body adds "(Genesis 14:18)… (Genesis 17:6, 16)… (2 Samuel 7:12-16; Luke 1:32-33)". Additive development, provenance recorded ("Master manuscript chapter 08…"), no contradiction.
2. **Explorer enrichment** — manuscript "The enthroned Christ" ends "(Matthew 6:10)"; explorer adds "; Colossians 1:13". Additive, no contradiction.
3. **Explorer enrichment** — manuscript "Sovereignty and stewardship" says "(Psalm 103:19)" without inline quotation; explorer inserts the quoted KJV sentence (verified EXACT, Q01). Additive, no contradiction.
4. **Chapter module is verbatim-identical to manuscript** for all four reproduced sections (curly typography preserved) — no divergence.
5. **Excerpt truncation** — the TR-11 manuscript excerpts cut off mid-chapter (end of "The enthroned Christ"); manuscript wording for ch.08 sections "The coming consummation" and "Kingdom living" is **not present** in the supplied excerpts. Those two sections exist in the importer-generated chapter module but cannot be corroborated against the supplied excerpt evidence (module header attests importer generation from docx sha `aa2a5eda30489a46…`). UNVERIFIABLE from supplied excerpts — not asserted as a divergence.

## Objective editorial defects

(File + exact string; NOT edited.)

1. **Bookless reference** — `content/biblical-atlas/chapters/kingdom-of-god.ts` (furtherReading of §"The kingdom already revealed and still awaited"): exact string `"reference": "28:18–20"`. A bare chapter:verse with no book name (intended: Matthew 28:18–20). The defect propagates to the TR-11 pack, "Foundational Scripture (as implemented)" line 2: `- 28:18–20 (KJV)`.
2. **Body-cited references absent from the entry's `scriptures` array** — `content/biblical-atlas/explorers/kingdom.ts`, entry `kingdom-royal-promise`: body cites "Genesis 17:6, 16" and "Luke 1:32-33", but the array is exactly `[ref("Genesis 14:18"), ref("Genesis 17:6"), ref("Exodus 19:6"), ref("2 Samuel 7:12-16")]` — no `Genesis 17:16`, no `Luke 1:32-33`. The pack's Foundational Scripture list mirrors the array (lists "Genesis 17:6 (KJV)" only), so the machine-checked range set never sees 17:16 / Luke 1:32-33.
3. **Apostrophe-style inconsistency between paired modules** — chapter module uses typographic ’ (e.g. "God’s sovereignty"), explorer module uses straight ' (e.g. "God's sovereignty") for the same sentences. Cosmetic; the pack faithfully reproduces both styles, which makes verbatim comparison style-sensitive.
4. **Pack-coverage note (defect of the pack, not the module)** — `kingdom.ts` contains a `kingdom-living` entry and the already/not-yet comparison table that appear in **neither** TR-11 nor TR-12 pack verbatim sections (TR-11 declares a "sovereignty-related subset"; TR-12's stated scope "Already/not-yet… material from the kingdom explorer" should include the table). Reviewers approving from the packs alone would not see that table's text (incl. its Revelation 11:15 and Colossians 1:13 "beloved Son" wording).

## PROPOSED refinements (pending review)

All items: **PROPOSED — PENDING REVIEW**. Nothing here is applied; no content edited.

1. **PROPOSED — PENDING REVIEW.** In `kingdom-of-god.ts` furtherReading, replace bookless `"28:18–20"` with `"Matthew 28:18–20"` (and regenerate the pack's Foundational Scripture list). Rationale: a bookless reference is objectively ambiguous in a publication-governed atlas and evades book-level range checks. Scripture basis: Matthew 28:18–20 (KJV).
2. **PROPOSED — PENDING REVIEW.** In `kingdom.ts` entry `kingdom-royal-promise`, extend `scriptures` to include `ref("Genesis 17:16")` and `ref("Luke 1:32-33")` so the array covers every body citation. Rationale: body/list reconciliation; keeps machine range-checking complete. Scripture basis: Genesis 17:16 ("kings of people shall be of her"); Luke 1:32–33 ("the Lord God shall give unto him the throne of his father David").
3. **PROPOSED — PENDING REVIEW.** In entry `kingdom-sovereignty-and-stewardship`, append a short clause noting Luke 4:5-6 records the devil's own claim, e.g. "(Luke 4:5-6 records the tempter's claim; Job 1:12 shows permission and limit)". Rationale: makes the permission-narrative handling self-evident to readers and reviewers, reinforcing corr-sovereignty-never-lost. Scripture basis: Luke 4:5-6; Job 1:12 (KJV).
4. **PROPOSED — PENDING REVIEW.** Either include the `kingdom.ts` already/not-yet comparison table in the TR-12 pack (its declared scope) or record in both packs why it is excluded. Rationale: pack completeness — reviewer decisions should see all in-scope implemented text.

## Artwork & resources

- **Atlas plate 08 — The Kingdom of God** (`image18.jpg`): real file EXISTS at `content/biblical-atlas/artwork/image18.jpg` (+ thumb); served only via editor-gated route `app/api/biblical-atlas/artwork/[file]/route.ts` (allowlist, fail-closed 404, no public URL); `artworkState: "pending-review"` in the chapter module. Correction **corr-sovereignty-never-lost OPEN** (`docs/biblical-atlas/artwork-correction-register.md` row 7; pack flag matches). Plate caption/alt embeds the safeguard text ("God's sovereignty was never lost… yielded authority is interpretive") — consistent with the boundary.
- Teaching text nowhere presumes the missing epilogue deliverables (Rod & Dove cinematic artwork, panoramic illustration, poster, PPTX, documentary — see TR-14 findings). No content in this area presumes unregistered assets.
- External resources (biblegateway.com, echoesandvisions.com) present in the chapter module and match manuscript.

## Evidence appendix (URLs + dates)

All KJV fetches via `https://bible-api.com/<ref>?translation=kjv` with UA `Mozilla/5.0 (X11; Linux x86_64) curl/8.0`, **fetched 2026-12-18**, cached at `/tmp/kjv-cache-c.json` (69 references; analysis date 2026-12-18 07:02 ACDT):
- https://bible-api.com/psalm+103:19?translation=kjv
- https://bible-api.com/matthew+6:10?translation=kjv
- https://bible-api.com/exodus+19:6?translation=kjv
- https://bible-api.com/romans+14:17?translation=kjv
- https://bible-api.com/colossians+1:13-14?translation=kjv
- https://bible-api.com/matthew+28:18-20?translation=kjv
- https://bible-api.com/john+18:36?translation=kjv
- https://bible-api.com/luke+4:5-6?translation=kjv · https://bible-api.com/job+1:12?translation=kjv
- https://bible-api.com/genesis+1:26-28?translation=kjv · https://bible-api.com/genesis+14:18?translation=kjv
- https://bible-api.com/genesis+17:6?translation=kjv · https://bible-api.com/genesis+17:16?translation=kjv
- https://bible-api.com/2+samuel+7:12-16?translation=kjv · https://bible-api.com/luke+1:32-33?translation=kjv
- https://bible-api.com/matthew+12:28-29?translation=kjv · https://bible-api.com/acts+2:29-36?translation=kjv
- https://bible-api.com/matthew+4:17?translation=kjv · https://bible-api.com/matthew+5:3-12?translation=kjv
- Repo evidence: `content/biblical-atlas/explorers/kingdom.ts` (lines 53–126, 135–140); `content/biblical-atlas/chapters/kingdom-of-god.ts` (lines 31–84, 65–82 furtherReading defect at 71); pack `TR-11-god-s-unchanging-sovereignty.md` (lines 5–25, 148–156); `docs/biblical-atlas/artwork-correction-register.md` (row 7); `manuscript-excerpts.json` areas.TR-11.
- Verification method: normalised substring matching (lowercase; punctuation/capitalisation/elision ignored per protocol), script `/home/david/.hermes/cache/scratch/kjv_check2.py`, results `/tmp/kjv-verify-c.json`; checksums via `sha256` first 16 hex (all MATCH).
