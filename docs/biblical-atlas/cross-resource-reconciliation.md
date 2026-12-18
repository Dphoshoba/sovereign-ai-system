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

### R8 master artwork intake (2026-12-18)

Approved master panorama intaken unmodified: `epilogue-panorama-rod-dove_v1.png` (sha256 `1d58439bd3919e1b…`, 3,431,525 B, 1670×941) + thumbnail derivative; registered as gallery plate 11 (explorer-owned, artworkState approved); epilogue explorer + gallery render it; R10/R11/R12/R13 candidate documents regenerated with the artwork embedded (placeholders replaced); master book + workbook usage reserved for the coordinated regeneration (AUTH-002 §2); documentary brief will reference it. Original Downloads file untouched; no other artwork approved by this decision.

### M04 draft candidate collection v0 (2026-12-18)

Epilogue candidate documents generated deterministically from the verified in-app teaching text (`scripts/atlas/build_candidate_docs.py`; source module sha256 `fc7ec2b477820d37…` in manifest): companion study DOCX (R12), teaching manuscript DOCX (R13), poster draft PDF with artwork placeholder (R10-draft, blocked by R8), presentation draft PPTX 21 slides (R11-draft), approved-changes compilation MD (regeneration input). All watermarked DRAFT — PENDING REVIEW; originals untouched; no study questions invented; read-back verification passed. Coordinated master regeneration remains ONE pass after M09 per AUTH-002 §2. Report: `resource-candidates/COLLECTION-REPORT.md`; checksums: `resource-candidates/v0/epilogue/manifest.json`.

## Verification hooks

- Resource checksums: `resource-inventory.md` + test-enforced re-hash every run (divergence of bytes impossible unnoticed).
- Website-side corrections: 9 regression pins in `atlas-explorers.test.ts` ("EV-ATLAS-06R Batch 1 authorial corrections") + audit-test updates.
- Corrected editions on arrival: intake per `plate-02-correction-spec.md` / `import_resources.py` path (real bytes + sha256 + supersedes + `pending-review`).
