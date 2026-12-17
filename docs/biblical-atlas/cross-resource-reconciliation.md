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

## Verification hooks

- Resource checksums: `resource-inventory.md` + test-enforced re-hash every run (divergence of bytes impossible unnoticed).
- Website-side corrections: 9 regression pins in `atlas-explorers.test.ts` ("EV-ATLAS-06R Batch 1 authorial corrections") + audit-test updates.
- Corrected editions on arrival: intake per `plate-02-correction-spec.md` / `import_resources.py` path (real bytes + sha256 + supersedes + `pending-review`).
