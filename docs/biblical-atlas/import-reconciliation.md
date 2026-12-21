# EV-ATLAS-02 — Import Reconciliation Report

**Source:** `From_Creation_to_Eternity_Revised_Master.docx` (Downloads, modified 2026-12-16 21:38 ACDT)
**SHA-256:** `aa2a5eda30489a463d8803bdd743443cc57da75d1b2086f672de0d81ae12c6b2` · **Size:** 14,268,428 bytes
**Extracted:** 2026-12-16T12:58:57+00:00 UTC · **Tool:** `scripts/atlas/import_manuscript.py` (committed; re-runnable)
**Generated:** `content/biblical-atlas/{chapters/*.ts, front-matter.ts, sources.ts, artwork/*}` — all marked *generated, do not edit by hand*

Supporting sources present in Downloads (recorded with checksums in `sources.ts`, **not** imported this phase): Revised Master PDF, Editorial Draft docx, Expanded Illustrated Review docx (×2), Workbook docx/pdf (×2), Teaching Series pptx, Ten Presentations zip.

## Imported (per chapter, ×10)

| Element | Result |
|---|---|
| Canonical id/slug/sequence | Unchanged from Phase 01 registry — exact match confirmed |
| Title | Canonical titles retained (see Flag 1 for chapter 08) |
| Subtitle | First manuscript line after each chapter heading, e.g. "Aaron and the Law versus Christ after the order of Melchizedek" |
| Foundational Scriptures | 34 structured references parsed from "Foundational reading:" lines, translation recorded as KJV (atlas default per EV-ATLAS-01 §6) |
| Teaching sections | 67 sections total (6–7 per chapter) with headings and full body text; the extended-study section per chapter carries its "Further reading:" line as 32 structured references |
| Biblical progressions | Chapter 01 "The unfolding history" (Creation → … → New creation, 16 milestones) and chapter 02 "The narrowing promise" (Eve → … → Jesus Christ, 10 milestones), rendered as accessible ordered lists |
| Discussion questions | 3 per chapter ("Chapter-specific discussion"), verbatim |
| Study and application | Verbatim paragraph per chapter (includes the personal-reflection questions) |
| Editorial qualifications | Preserved verbatim inside body text (e.g. Luke's maternal-line reading "traditional, not explicitly stated"; chromosome statements excluded; "Ark of Salvation" labelled illustrative analogy; sovereignty-never-lost) and inside plate captions |
| Illustration references | 10 plates (image2.png, image12–20.jpg) + front-matter timeline artwork (image1.png); extracted to `content/biblical-atlas/artwork/` (**outside `public/`**), sha256 per file in `sources.ts` |
| External resources | BibleGateway + echoesandvisions.com links per chapter, as real available links |
| Front/back matter | Title block, dedication (incl. Psalm 115:1 KJV), editorial note, contents list, epilogue (incl. Romans 11:36 KJV), 10-line scripture study index, editorial acceptance checklist → `front-matter.ts` |
| Provenance | Filename, sha256, extraction date, importer path and per-chapter word counts embedded in every chapter record |

**Totals:** 4,036 words of chapter teaching text; 66 structured scripture references; 11 artwork files (≈14.3 MB).

## Omitted (not present in the source — nothing invented)

| §4 field | Disposition |
|---|---|
| Teaching summaries | No distinct per-chapter summary exists in the manuscript → left `null`; subtitle + first section carry the introduction |
| Comparison tables | Manuscript contains **zero** tables; comparisons are prose within teaching sections → `comparisonTables: []`; accessible table component built and ready |
| Dated timelines | Manuscript explicitly disclaims dated chronology ("selected theological milestones") → `timeline: []`; milestone progressions carry the sequence instead. Phase 03 explorers must not invent dates |
| Key theological truths | No discrete lists in the manuscript → field absent; `KeyTruths` component renders nothing until editorial supplies data (auto-derivation would misrepresent extraction as doctrine) |
| Downloadable resources | None in the manuscript → programme manifest remains explicitly `unavailable` |
| Related chapter references | Only the **explicit** seven-threads/seven-themes cross-references imported (chapters 01 and 10 → chapters 02–08). No relations inferred for chapters 02–09 |

## Transformed

1. Multiple body paragraphs per section joined into single section bodies (manuscript is one-paragraph-per-section; joins are lossless).
2. Arrow progressions (`A → B → C`) parsed into structured steps and rendered as semantic ordered lists with `aria-hidden` arrows — typeset text, never image lettering (EV-ATLAS-02 §6).
3. Plate captions split into: alt text (full caption), caption, and `artworkState` classification. Captions take precedence over artwork, per the manuscript's editorial note.
4. Scripture references structured as `{ reference, translation }`; KJV recorded as the collection default. The two verbatim KJV quotations (Psalm 115:1, Romans 11:36) are preserved inside dedication/epilogue text.
5. Artwork binaries moved to a non-public content directory; served only via the authenticated `/api/biblical-atlas/artwork/[file]` route against an exact-filename allowlist.
6. Review state reset for the merged records: every chapter remains `draft` / scripture `unverified` / artwork `unverified` — import verifies nothing.

## Flagged for editorial review (not silently reconciled)

1. **Chapter 08 title:** manuscript heading is "The Kingdom"; canonical registry title is "The Kingdom of God". Canonical retained; discrepancy recorded here.
2. **Plate 02 (Promised Seed):** caption states genetic statements are "unverified and must not be taught as biblical or scientific facts" → state `corrections-required` (chromosome-claims correction area).
3. **Front-matter timeline artwork:** "proof, pending final lettering and theological review" → `pending-review`; excluded from chapter content.
4. **All ten plates** are editorial proofs → `pending-review` (none `verified`/`approved`); captions carry the remaining correction areas (ram not lamb; anchor within the veil; Moses mediator/Aaron high priest; Solomon's Temple fixed-not-eternal; sovereignty never lost; New Jerusalem sun/moon).
5. **Elided reference:** chapter 03 further reading "Hebrews 8:6–13; 9:15" — the "9:15" carries no book name in the source. Preserved as written; validator accepts the elided form; flagged for editorial normalisation.
6. **Title line spacing:** front matter reads "FROM CREATIONTO ETERNITY" (missing space, small-caps artifact). Preserved verbatim; the app displays the canonical collection title instead.
7. **Manuscript editorial note:** independent verification of every quotation/reference, final pastoral review and print preflight are outstanding — the basis for keeping all scripture states `unverified` despite automated format checks passing. Automated checks are format validation only, never theological certification.

## Editorial approval architecture (§8 inspection result)

Existing infrastructure inspected: Prisma `Article` model with `approvedBy`, `ArticleReviewNote`, plus the admin article-review UI and `lib/publishing` guards. **No schema change was made in this phase.** Phase 02 approvals remain file-based: an editor changes a chapter's `review` block (identity + timestamp) in a committed change — git history is the audit trail. If approvals must later change without deploys, the proposed architecture is an `AtlasChapterReview` Prisma model mirroring the Article pattern (additive migration, trivial rollback by dropping the table, separate production approval required per EV-ATLAS-02 §8). This is documented, not built — no speculative scaffolding.
