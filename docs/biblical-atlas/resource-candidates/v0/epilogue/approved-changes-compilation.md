# Approved Changes Compilation — input for the ONE coordinated master-resource regeneration

DRAFT CANDIDATE — PENDING AUTHORIAL REVIEW (EV-ATLAS-FINAL-001 M04). Not final; not approved; not for distribution.

Purpose: single actionable list of every authorially approved wording change
(AUTH-001 nine corrections, AUTH-002 F01 pair) and every M02 objective correction
(implemented + verified; final approval pending), extracted verbatim from the cumulative
reconciliation ledger — the single source of truth. Applied to master manuscript, workbook,
posters and presentations only at the coordinated regeneration after M09 decisions.

---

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


(Batch 1 AUTH-001/AUTH-002 rows: see ledger sections above this extract.)
