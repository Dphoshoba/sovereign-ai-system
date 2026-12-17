# Biblical Atlas — Editorial Reconciliation Report (EV-ATLAS-06 §6, V3)

Resources compared against the approved manuscript baseline (`From_Creation_to_Eternity_Revised_Master.docx`, sha256 `aa2a5eda30489a46…`). Methods: stdlib text extraction (docx `word/document.xml`, pptx slides + notes), checksum verification, filename/ordering comparison. No original was modified; no corrected editions exist yet — version relationships remain as recorded in Phase 05 (`resource-inventory.md`).

## Findings

| Check | Result |
|---|---|
| File integrity (29 resources + 11 thumbnails) | **PASS** — sha256/bytes re-verified against disk by the test suite every run; importer asserts on copy |
| Chapter titles & ordering (workbook TOC, master deck, individual decks, poster filenames) | **PASS with one known variance** — all sources use "08 The Kingdom" where the canonical registry title is "The Kingdom of God" (manuscript heading variance, Phase-02 flag 1; consistent across ALL resources — a manuscript-family convention, not corruption). Sequence 01–10 intact everywhere |
| Scripture references in resources | **PASS** — 1,015 mentions extracted from 13 docx/pptx files, all valid in KJV versification (`audit_resource_refs.py`); KJV identity consistent |
| Terminology & teaching progression | **PARTIAL (machine)** — master deck slide 1 shows the series pattern ("01 The Master Timeline — The eternal purpose of God — Foundational reading: Ephesians 1:4–10; Genesis…"); individual deck 04 matches chapter 04 theme ("From sacrificial covering to eternal redemption"). Full terminology comparison = human editorial pass (V2/V3 sign-off) |
| Workbook exercises | **STRUCTURE VERIFIED** — 493 text lines, title block "From Creation to Eternity — Companion Bible Study Workbook", all ten chapter sections present (with the "The Kingdom" variance); exercise-by-exercise review = human pass |
| PowerPoint content & notes | **VERIFIED (structure)** — master deck = exactly **108 slides + 108 notes slides** (registry claim confirmed); individual decks ≈ 11 slides + notes each with presenter opening notes |
| Poster content (10 PDFs) | **BLOCKED — manual** (no stdlib PDF text path); filenames map 1:1 to canonical chapters 01–10 |
| Illustration captions | **PASS** — captions/alt single-sourced from chapter records; gallery renders typeset captions alongside artwork (never image-embedded text as authority) |
| Version relationships | **PASS** — originals never overwritten; duplicates registered once (Phase-05 inventory §C); corrected editions would be new assets with explicit supersedes text (registry design) |
| Source attribution | **PASS** — every resource record carries provenance (located path, checksum, verification date); manuscript sha256 throughout |
| Copyright / distribution permissions | **HUMAN ACTION** — all resources are David George's own works (author of record); KJV permission note in `scripture-verification-register.md` (UK Crown copyright caveat for print); any third-party stock inside the PDFs/posters to be confirmed during manual inspection |
| Draft/corrected/verified/approved distinction | **PASS** — availability states + `publicationEligible: false` everywhere; nothing claims verified/approved |

## Epilogue resource collection (reviewed separately per §6)

`EPILOGUE_RESOURCE_COLLECTION` — 6 entries, registered apart from the canonical registry (test-enforced). Interactive diagram exists in-app with the 04A qualifications intact. **Rod and Dove artwork: NOT supplied as of 2026-12-17 — not imported, not referenced, not fabricated** (import path ready: drop file → extend `import_resources.py` TOP_LEVEL → checksum → register; the spec's condition "only after the actual file is supplied and checksummed" is enforced by the registry design — `fileId` without generated facts throws). Five missing deliverables carry honest `missing` states with dated notes.

## Editorial reconciliation actions (human)

1. Workbook exercise-by-exercise review against chapters (David George / editorial).
2. Poster + PDF manual text inspection (13 files).
3. Decision on the "The Kingdom" vs "The Kingdom of God" variance: keep manuscript-family titles inside resources, canonical title in-app (current state), or normalise resources in a corrected edition (new version, never overwrite).
4. Third-party content check inside visual PDFs.

---

## EV-ATLAS-06R Batch 1 — authorial-review changes and future resource corrections

Batch 1 decisions (David George, 2026-12-17; `review-decisions.md`) modified app content **after** import; these are authorial-review changes, not manuscript text. The master manuscript and derived resources still carry the pre-correction readings — **future corrections required** (new editions only; originals never overwritten):

| Resource | Required future correction | Source directive |
|---|---|---|
| Master docx/PDF (`From_Creation_to_Eternity_Revised_Master`) | ch02 "Providence through generations": Judah/Joseph Egypt-preservation attribution; milestone progression to include Mary (11); eight-dimension framework is already the manuscript's own (app text now restored to it); concluding prepared-body purpose section | TR01-C01/C03/C05 |
| Workbook (docx/PDF) | Session 02 exercises/discussion: same attribution correction + Mary milestone + counting-convention and women-description clarifications (Tamar/Rachab/Ruth named; Uriah's wife indirect; Mary subsequently) | TR01-C01/C03, TR02-C03 |
| Poster 02 (`02_The_Promised_Seed.pdf`) | Plate 02 corrected edition requirements (genetic claims removed, maternal-line labelled, Mary in milestone presentation, refs verified, high-contrast lettering) | 06R §3 artwork decision |
| Presentations 02 (`02_The_Promised_Seed.pptx`) + master deck ch02 slides | Same attribution + milestone + framework alignment as master docx | TR01-C01/C03 |
| Plate 02 artwork (`image12.jpg`) | Corrected edition as NEW asset with supersedes relationship | 06R §3 |
| App generator caveat | `promised-seed.ts` (importer-generated) and `matthew-1.ts`/`luke-3.ts` (build-script-generated) now carry authorial edits — re-running the importer/generator overwrites them until the sources above are corrected; headers carry the warning | — |

No manuscript, workbook, poster or presentation file was modified in 06R (all checksums unchanged — the test suite re-verifies on every run).
