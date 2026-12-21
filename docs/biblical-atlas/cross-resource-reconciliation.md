# Cross-Resource Reconciliation Register (EV-ATLAS-06R AUTH-001 §5)

**Purpose:** the website (app content) received the Batch-1 authorial corrections; the downloadable/print resources have NOT — they still carry the pre-correction readings. This register tracks every affected resource so website and teaching resources do not silently diverge. **Originals are preserved untouched (checksums unchanged — re-verified by the test suite every run); future corrections are NEW editions with supersedes relationships, never overwrites.**

Authorisation: EV-ATLAS-06R-AUTH-001 (David George, 2026-12-17). Website-side changes: commit `33cbd340`, branch `hermes/ev-atlas-06r-batch-01-corrections`.

| Resource | Batch-1 state | Divergence from website | Required future correction | Directive |
|---|---|---|---|---|
| **Interactive genealogy explorer** (app) | **CORRECTED** (comparison teaching entries, Benson attribution, counting convention, Luke 76/75/God clarification) + final wording refinement TR02-F01 (Luke 2:8–14; 2:25–32; 17:11–19 replace the Samaritans/Gentiles summary) | — (website side) | none | TR02-C01…C04, TR02-F01 |
| **Chapter 2 teaching content** (app, `promised-seed.ts`) | **CORRECTED** (Mary milestone, eight dimensions, Judah/Joseph attribution, 11 foundational refs, purpose section) + final wording refinement TR01-F01 (eight devotional expressions celebrate the preparation; the eternal Son is never described as planned/prepared/procured) | — | none | TR01-C01…C05, TR01-F01 |
| **Milestone dataset** (app, `milestones.ts`) | **CORRECTED** (11 persons) | — | none | TR01-C01/C03 |
| **Master manuscript** (`From_Creation_to_Eternity_Revised_Master.docx`/`.pdf`, sha256 `aa2a5eda…`) | unchanged original | ch02 "Providence through generations" attribution; ten-name milestone progression; no concluding purpose section; (eight-dimension framework is the manuscript's own — website restored to it, so no divergence there) | corrected edition when the author next revises the manuscript | TR01-C01/C03/C05 |
| **Teaching workbook** (docx/PDF, sha256 `fba5f47c…`) | unchanged original | Session 02 exercises/discussion: attribution, milestone count, counting-convention and women-description clarifications | corrected edition (new version) | TR01-C01/C03, TR02-C03 |
| **Illustrated poster 02** (`02_The_Promised_Seed.pdf` + plate `image12.jpg`) | unchanged original | genetic claims, unlabelled maternal line, ten-name milestone presentation | **corrected edition REQUIRED** (authorial decision 2026-12-17) — spec: `review-pack/plate-02-correction-spec.md` | 06R §3 artwork decision |
| **PowerPoint presentations** (`02_The_Promised_Seed.pptx`; master deck ch02 slides) | unchanged originals | same deltas as master manuscript ch02 | corrected editions aligned with the revised manuscript | TR01-C01/C03 |
| Other nine posters/decks, plates 01+03–10 | unchanged originals | none from Batch 1 (their areas are later review batches) | per their future batch decisions | — |

## Generator/importer caveat (divergence control)

`promised-seed.ts` (importer-generated), `matthew-1.ts` / `luke-3.ts` (build-script-generated) now carry authorial edits **on top of** generated content. Re-running `import_manuscript.py` or `build_genealogies.py` WILL OVERWRITE them until the manuscript/generator inputs are corrected — each file header carries the warning; this register is the tracking list. Divergence direction is controlled: website = corrected, resources = original, both explicitly recorded; nothing claims the resources already match.

## Cumulative editorial change ledger (AUTH-002 §2)

**Policy (David George, AUTH-002):** approved editorial changes accumulate across all seven review batches; **one coordinated regeneration** of the master manuscript, workbook, posters, presentations and associated resources happens **after all seven batches are approved** — no repeated per-batch regeneration. This ledger is the single cumulative record feeding that regeneration. Full before/after texts: `review-pack/batch-1-reconciliation.md` + regenerated TR packs.

| ID | Original wording (abridged) | Revised wording (abridged) | Approval status | Affected resources | Source version/checksum (current) | Artwork dependency |
|---|---|---|---|---|---|---|
| TR01-C01 | 10 milestones, Eve→…→David→Jesus Christ | 11 milestones; Mary inserted (Luke 1:26–35), qualification retained | Authorised (AUTH-001) · implemented · verified · **final confirmation pending** | ch02 app; milestones dataset; manuscript/workbook/poster-02/deck-02 (future edition) | `milestones.ts`=`cf2d48bee3b0aa21…` | Plate 02 corrected edition must include Mary |
| TR01-C02 | "The Son was promised, planned, prepared… fulfilled" | Eight dimensions restored: Planned/Prepared/Preserved/Promised/Protected/Projected/Propelled/Procured with refs; labelled synthesis; eternal-Son clarification | same | ch02 app; manuscript already carries the framework (no divergence); workbook/deck (future) | `promised-seed.ts`=`9d1f926eebadc0fc…` | — |
| TR01-C03 | "Judah… preserved the family in Egypt (Genesis 45:4-8)" | Judah = royal significance (Gen 49:10); Joseph = Egypt ministry (Gen 45:4–8); Gen 44:18–34 optional devotional parallel | same | ch02 app; milestones; manuscript/workbook/deck-02 (future) | as above + `cf2d48bee3b0aa21…` | Poster-02 text check |
| TR01-C04 | 4 foundational refs (incl. Luke 1:26–38) | 11 refs per directive (Luke 1:26–35 replaces 26–38) | same | ch02 app; workbook (future) | `promised-seed.ts`=`9d1f926eebadc0fc…` | — |
| TR01-C05 | (absent) | New concluding section "The purpose of the prepared body" (Heb 2:14–18; 10:5–14) linking Blood/Priesthood/Salvation/Kingdom | same | ch02 app; manuscript/workbook/deck (future) | as above | — |
| TR02-C01 | (absent) | New comparative entry "Distinct theological emphases" (synthesis) | same | genealogy explorer | `teaching.ts`=`0b9123c55c56f51a…` | — |
| TR02-C02 | generic "traditional interpretation" | Benson's Commentary named; all disclaimers retained | same | luke-3 dataset quals | `luke-3.ts`=`545b53c0d73f30b8…` | Plate 02 must label maternal-line reading |
| TR02-C03 | "41 persons… anchors"; "Four women are named"; "75 named ancestors" | Explicit counting convention (42 counted positions vs 41 direct-line entries); women description corrected; Luke 76/75/God-not-entry | same | matthew-1 + luke-3 quals; workbook (future) | `matthew-1.ts`=`8cdb9ed5d6893ce2…` | Plate 02 embedded refs verification |
| TR02-C04 | (absent) | New comparative entry "The First Adam and the Last Adam" (created vs eternal sonship) | same | genealogy explorer | `teaching.ts`=`0b9123c55c56f51a…` | — |
| TR01-F01 | refinement of C02 section intro ("the Son was Planned (…)…") | AUTH-002 verbatim: "The eternal Son, who was with God and was God before creation… eight devotional expressions: Planned, Prepared, … Procured." + Associated Scriptures line; safeguards retained | Authorised (**AUTH-002**) · implemented · verified · **final confirmation pending** | ch02 app; future manuscript edition | `promised-seed.ts`=`9d1f926eebadc0fc…` | — |
| TR02-F01 | "announced to shepherds, Samaritans and Gentiles alike" | AUTH-002 verbatim: "Luke's Gospel records the announcement… beyond the boundaries of Israel." + associated refs Luke 2:8–14; 2:25–32; 17:11–19 | Authorised (**AUTH-002**) · implemented · verified · **final confirmation pending** | genealogy explorer | `teaching.ts`=`0b9123c55c56f51a…` | — |

Batches 2–7 rows append here as decisions arrive. Pack content checksums after AUTH-002 restructuring: TR-01 `391e481fe88adc10`, TR-02 `43d67ed069a09fb5`.

### M02 objective editorial corrections (EV-ATLAS-FINAL-001 §2.1 — applied autonomously, 2026-12-18)

Quotation-accuracy/attribution/data-reconciliation fixes from the deep analysis (`review-pack/analysis/`); all approved-status = **implemented+verified, final approval pending**; all packs regenerated (checksums in `consolidated-authorial-review.md` status board).

| ID | Fix | Files | Analysis ref |
|---|---|---|---|
| M02-F01 | Hebrews 9:28 KJV "without sin" (article removed, ×2) | rod-of-his-strength.ts | TR-12 D1 / TR-14 D3 |
| M02-F02 | Romans 5:9 quote restored "Being **now** justified…" (×2 callers) | blood.ts, salvation.ts | TR-05 D1 / TR-10 D5 |
| M02-F03 | Oath citation "(Hebrews 7:21, citing Psalm 110:4)" — quoted wording is Hebrews' | priesthood.ts (explorer) | TR-06 D1 / P-07-2 |
| M02-F04 | Acts 2:32-33 citation scope (quote spans both verses; array updated) | rod-of-his-strength.ts | TR-14 D2 |
| M02-F05 | Hebrews 12:22 quote restored "mount Sion, **and unto** the city…" | rod-of-his-strength.ts | TR-14 D5 |
| M02-F06 | "diagram below" → "above" (objectively false; diagrams render above entries — ThemeExplorerView L58/61 vs L105) | rod-of-his-strength.ts, priesthood.ts | TR-14 D1 / TR-07-08 D2-3 |
| M02-F07 | Unclosed appositive: "Son of David and Son of Man**,** entered history" (+ importer-divergence header) | jesus-christ-the-centre.ts | TR-03 D1 |
| M02-F08 | Missing citation added: "(Jeremiah 31:32)" | covenants.ts | TR-04 D5 / P-04-3 |
| M02-F09 | Body-cited refs added to scriptures arrays: Exodus 19:4; Genesis 8:20-22; Genesis 17:16 + Luke 1:32-33; Acts 1:8, Ephesians 4:30, Jeremiah 31:33, 1 Peter 2:5 | dwelling.ts, salvation.ts, kingdom.ts, rod-of-his-strength.ts | TR-09 D2, TR-10 D2, TR-11 D2, TR-12 D2, TR-14 D4 |
| M02-F10 | Pack generator: `).;` artifact eliminated; explorer-area plates surfaced via relatedChapterIds (plate 05 now in TR-07/08); filtered areas include matching comparison tables (kingdom already/not-yet + kingdom-living now in TR-12) | build_review_pack.mts | TR-04 D3, TR-07/08 D1, TR-11 D4 / TR-12 D3 |
| M02-F11 | Manuscript-excerpt extraction: TR-13 duplicate ch01 excerpts → 3 distinct (keywords + dedupe) | extract_manuscript_excerpts.py | TR-13 D1 |

**Deferred to reviewer (NOT applied):** B6 normalisation family (dashes, bookless elisions, fulfilment spelling, apostrophes); Jeremiah 31:33 "I" variance; Genesis 17:13 "shall be"; origin-label mismatches (TR-06/TR-12); Bethel heading/body; subtitle asymmetry (TR-10); P-10-2/P-10-3 table cells; TR-13 near-KJV phrasing + chapter disclaimer; Psalm 110:5 tense paraphrase. All itemised in A2 findings + dossier "Cross-area observations".

### EV-ATLAS-FINAL-002 implementation ledger (2026-12-19)

Authorisations recorded in `review-decisions.md`; directive archived in `EV-ATLAS-FINAL-002.md`. Per-area implementation (§1 refinements — all authored as authorial-review modifications, pinned by regression tests in `atlas-theology.test.ts` "EV-ATLAS-FINAL-002 §1" block, packs regenerated with fresh checksums in the dossier):

| Area | Implemented change (module) |
|---|---|
| TR-03 | Restored conception by the Holy Ghost + virgin birth (Luke 1:35; Isaiah 7:14; Matthew 1:22-23), eternal Word made flesh (John 1:1, 14), prepared-body purpose with Hebrews 10:5-10 quotation; genetic-claims prohibition retained verbatim (`jesus-christ-the-centre.ts` "The promised Son") |
| TR-04 | Quotation variants corrected to the collated KJV edition: "my covenant **shall be** in your flesh" (Genesis 17:11-13); Jeremiah 31:33 note now "…and will be their God" per the five collated witnesses with the carried-subject explanation; five covenants + Eden context untouched (`covenants.ts`) |
| TR-05 | Shadow/substance comparison table reclassified explicit-scripture → **theological-interpretation** ("covering" is atlas vocabulary); covering-vs-removal distinction preserved (`blood.ts`) |
| TR-06 | King-and-everlasting-Priest presentation strengthened (Zechariah 6:13 quotation; Genesis 14:18; Hebrews 7:1-3; Psalm 110:1, 4); tribal descent vs priestly order distinction kept; intercession row now cites Hebrews 7:23 (`priesthood.ts`) |
| TR-07 | Promise/oath vs priestly-appointment-oath distinction preserved and sharpened (Genesis 22:16-18 "By myself have I sworn"; Psalm 110:4 KJV wording note); Surety of the better covenant identified (Hebrews 7:22) (`priesthood.ts`) |
| TR-08 | Hebrews 6:19-20 quotation completed through "…even Jesus, made an high priest for ever after the order of Melchisedec"; Forerunner + anchor-within-veil preserved (`priesthood.ts`) |
| TR-09 | Abraham's Bethel association added (Genesis 12:8 altar between Bethel and Hai) alongside Jacob's (Genesis 28:10-22); eight-stage progression untouched (`dwelling.ts`) |
| TR-10 | Conflated statements separated: 1 Peter 1:5 (kept through faith) distinguished from John 10:28 (never perishing); Hebrews 6:18 and 1 Peter 1:4 now quoted verbatim with quotation marks; ark-as-illustration of refuge in Christ preserved (`salvation.ts`) |
| TR-11 | "Delivered up, not lost" now explicitly labelled the atlas's interpretive gloss on 1 Corinthians 15:24, 28; sovereignty-never-lost teaching preserved (`rod-of-his-strength.ts` consummation text) |
| TR-12 | Present/future distinction preserved; millennial-enumeration provenance corrected — "editorial expansion (EV-ATLAS-04 §10), not manuscript text" (`kingdom.ts`) |
| TR-13 | Marriage safeguard mirrored to the chapter module ("illustrative theological connection, not a formal prophecy"); celestial-light safeguard: Revelation 21:23 quoted verbatim + "exceeds a simple return to Eden" labelled interpretive with Revelation 21:22 warrant (`paradise.ts`, `paradise-restored.ts`) |
| TR-14 | Psalm 110 exposition completed through verse 7 ("He shall drink of the brook in the way…") with illustrative-reading label; Psalm 110:5-6 KJV syntax restored; Titus 2:14 attributed to Christ's self-giving with the Spirit's present ministry distinguished; scriptures array 110:5-6 → 110:5-7; past/present/future framework + Spirit-as-divine-Person safeguards untouched (`rod-of-his-strength.ts`) |

§2 editorial standardisation (same pass): **fulfillment→fulfilment ×4** (covenants-of-god, master-timeline, promised-seed, the-blood — teaching prose, not quotations; zero US spellings remain in content modules); **ambiguous references:** full-corpus scan found zero unqualified chapter:verse references remaining (the Hebrews 7:22/8:6/9:15/12:24 cases were qualified in the TR-04/06/07 edits); **display titles:** verified already standardised (registry titles, slug-based routes untouched); **origin labels:** TR-12 provenance corrected (above) + three priesthood entries' provenance strings now explicitly separate manuscript text from governance/authorial additions (TR-06 findings item 2); **TR-04/TR-12 manuscript-comparison gaps RESOLVED:** extractor root cause was the `[:4]` hit budget starved by front-matter matches — replaced with even-spacing sampling across the document + expanded keywords; TR-04 now surfaces Sinai-covenant and Abel chapter text, TR-12 the kingdom-consummation and sovereignty chapters (`manuscript-excerpts.json` regenerated).

KJV spelling inside direct quotations untouched throughout. All 14 packs regenerated (checksums in the dossier status board).

### EV-ATLAS-FINAL-002 §3 corrected-artwork intake (2026-12-19, commit 5217edcd)

Five corrected editions (`image12/13/15/16/17_v2.png`, 1672×941 PNG) supplied by David George via `EV_Atlas_Corrected_Artwork_Candidates.zip`; supplier manifest checksums matched extracted bytes; agent full-resolution inspection vs approved specs: all five PASS with four recorded deviations (E.9 consolidated review in the acceptance package: plate 02 Luke note shortened; plate 05 chain reaching outward through the veil opening, captioned; plate 06 1 Kings 8:27 opening clause omitted; plate 07 chain meets lower shank — cosmetic). Governed registration: importer rerun (17 plates/17 thumbs), inventory entries with verified sha256/bytes, gallery + chapter illustration records switched to corrected editions (approved/approved), five correction-register entries closed `verified` via inspected+accepted editions, originals + R8 preserved unchanged, tests updated (165/165). Full record: `asset-intake-manifest.md` intake section.

### EV-ATLAS-FINAL-002 §4 coordinated regeneration (2026-12-19/20)

Single pass via `scripts/atlas/regenerate_master_collection.py` over the verified content dump (`dump_content.mts` → /tmp/atlas-content.json): ten deliverable families → `docs/biblical-atlas/regenerated-collection/v1/` (watermarked PENDING AUTHORIAL ACCEPTANCE; imported originals untouched; corrected artwork v2 + R8 embedded as q88 JPEG derivatives — source PNGs unchanged). **Result: 33 files + MANIFEST.json (checksum root), 67 MiB total.** Verification (script `verify_regen.py` evidence): all 33 manifest sha256 checksums match on-disk bytes; zip integrity OK (33 entries, testzip clean); master manuscript 24 pp PDF / 324-para DOCX containing the FINAL-002 refinements (probe checks: Holy Ghost conception ✓, prepared body ✓, Psalm 110:7 brook ✓, illustrative-analogy label ✓); workbook 11 pp; all 11 posters single-page A3; master presentation **94 slides, 94/94 with speaker notes** (content-driven count; the historical 108 belonged to the imported original deck); Scripture index **225 distinct references**. Family 6 (digital atlas) = the platform itself — verification note in the collection. Post-regeneration quoted-verse re-audit covers all 33 regenerated documents (scope `regen/*` in `quoted-verse-evidence.json`).

### R8 master artwork intake (2026-12-18)

Approved master panorama intaken unmodified: `epilogue-panorama-rod-dove_v1.png` (sha256 `1d58439bd3919e1b…`, 3,431,525 B, 1670×941) + thumbnail derivative; registered as gallery plate 11 (explorer-owned, artworkState approved); epilogue explorer + gallery render it; R10/R11/R12/R13 candidate documents regenerated with the artwork embedded (placeholders replaced); master book + workbook usage reserved for the coordinated regeneration (AUTH-002 §2); documentary brief will reference it. Original Downloads file untouched; no other artwork approved by this decision.

### M04 draft candidate collection v0 (2026-12-18)

Epilogue candidate documents generated deterministically from the verified in-app teaching text (`scripts/atlas/build_candidate_docs.py`; source module sha256 `fc7ec2b477820d37…` in manifest): companion study DOCX (R12), teaching manuscript DOCX (R13), poster draft PDF with artwork placeholder (R10-draft, blocked by R8), presentation draft PPTX 21 slides (R11-draft), approved-changes compilation MD (regeneration input). All watermarked DRAFT — PENDING REVIEW; originals untouched; no study questions invented; read-back verification passed. Coordinated master regeneration remains ONE pass after M09 per AUTH-002 §2. Report: `resource-candidates/COLLECTION-REPORT.md`; checksums: `resource-candidates/v0/epilogue/manifest.json`.

## Verification hooks

- Resource checksums: `resource-inventory.md` + test-enforced re-hash every run (divergence of bytes impossible unnoticed).
- Website-side corrections: 9 regression pins in `atlas-explorers.test.ts` ("EV-ATLAS-06R Batch 1 authorial corrections") + audit-test updates.
- Corrected editions on arrival: intake per `plate-02-correction-spec.md` / `import_resources.py` path (real bytes + sha256 + supersedes + `pending-review`).
