# EV-ATLAS-06R — Batch 1 Authorial Correction Authorisation

**Authorisation reference:** EV-ATLAS-06R-AUTH-001  
**Authorising reviewer:** David George  
**Baseline:** `8b12d466`  
**Status:** Corrections authorised — final approval pending

## 1. Explicit authorial decisions

David George has authorised:

- TR01-C01 through TR01-C05 — all five Promised Seed refinements.
- TR02-C01 through TR02-C04 — all four genealogy refinements.
- Plate 02 — corrected edition required, preserving the original.
- Front-matter artwork — approval deferred until actual visual inspection.
- Reviewer assignment — David George confirmed as authorial reviewer.
- Continued production HOLD.

Implement the preceding Batch 1 Authorial Review Corrections specification in full.

## 2. Implementation requirements

Create an isolated branch from `8b12d466`:

`hermes/ev-atlas-06r-batch-01-corrections`

Use the established `ev-atlas-phase-workflow` skill.

Preserve all verified genealogical entries and existing theological safeguards.

Record the nine authorised refinements as authorial-review changes with appropriate provenance.

Do not introduce unsupported genetic claims or present traditional interpretations as explicit biblical statements.

## 3. Artwork correction

Prepare the Plate 02 correction specification and intake requirements.

Import a corrected illustration only when the actual replacement file is supplied.

Preserve the original artwork and its checksum.

Do not close either artwork correction before inspection of the replacement.

Keep the front-matter correction open.

## 4. Authorial decision register

Record the explicit decisions in the appropriate review and blocker registers.

Distinguish:

- Authorisation to implement corrections.
- Corrections implemented.
- Corrections verified.
- Final authorial approval.
- Publication eligibility.

The current authorisation satisfies only the first of these stages.

## 5. Cross-resource reconciliation

Identify all affected resources, including:

- Master manuscript.
- Teaching workbook.
- Illustrated posters.
- PowerPoint presentations.
- Interactive genealogy explorer.
- Chapter 2 teaching content.

Prepare a reconciliation register so that the website and downloadable teaching resources do not diverge.

Preserve original resource versions.

## 6. Verification

Run the complete atlas test suite, retaining the existing 143-test baseline except for explicitly authorised assertion changes.

Add regression tests for:

- Mary's inclusion in the selected milestones.
- The eight dimensions of divine preparation.
- Judah's royal significance and Joseph's providential ministry.
- Expanded foundational Scriptures.
- Correct genealogical counting explanations.
- The traditional maternal-line interpretation.
- The First Adam and Last Adam comparison.
- Continued fail-closed publication governance.

Run the definitive clean-protocol type-check and scoped ESLint.

## 7. Acceptance report

Return:

1. Starting and ending SHAs.
2. All nine correction dispositions.
3. Before-and-after teaching text.
4. Updated TR-01 and TR-02 review packs.
5. Updated source and content checksums.
6. Cross-resource reconciliation findings.
7. Artwork correction status.
8. Test, type-check and lint results.
9. Outstanding release blockers.
10. Explicit final authorial decision fields.

Do not mark TR-01 or TR-02 finally approved.

## 8. Operational boundary

No merge, deployment, production migration, infrastructure provisioning, scheduler changes or public publication.

Maintain production HOLD.

Return the corrected Batch 1 for final authorial inspection before proceeding to Batch 2.

**Soli Deo Gloria — To God Alone Be the Glory.**