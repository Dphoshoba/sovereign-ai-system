# EV-ATLAS-06R — Release Blocker Resolution

**Programme:** Echoes & Visions Interactive Biblical Atlas  
**Project:** From Creation to Eternity  
**Authorisation:** Verification support and controlled remediation only  
**Production status:** HOLD

> Archived phase specification — reproduced as issued. Results: `EV-ATLAS-06R-acceptance-report.md`.

## 1. Accepted baseline

EV-ATLAS-06 is accepted as a completed verification phase with unresolved release blockers.

- Repository: `echoes-visions-nextjs-cta`
- Branch: `hermes/ev-atlas-06-comprehensive-verification`
- Starting baseline: `8b9fbc9d`
- Implementation: `4e64d46f`
- Verification registers: `09f22a8b`
- Acceptance SHA: `c4169f9d`
- Atlas tests: 143/143 PASS
- Production-equivalent build: PASS
- Type-check: PASS
- ESLint: PASS
- Platform regressions: zero reported
- Existing baseline failures: 11
- Production release: HOLD

Preserve this baseline.

Create an isolated branch from `c4169f9d`:

`hermes/ev-atlas-06r-release-blocker-resolution`

Use `ev-atlas-phase-workflow`.

## 2. Mission

Prepare a manageable, evidence-based human review process and resolve the remaining release blockers without expanding the engineering scope.

Do not begin production deployment.

## 3. Consolidated blocker register

Use the actual `docs/biblical-atlas/release-blockers.md` as the authoritative blocker register.

Preserve all B1–B12 identifiers.

Return the exact description, owner, evidence requirement, dependency and current status of each blocker.

Reconcile the abbreviated acceptance summary with the complete blocker register.

Do not invent the description of B12.

## 4. Human theological review pack

Prepare an authorial review pack covering all fourteen theological areas.

For each review item, provide:

- Review identifier.
- Actual implemented teaching text.
- Associated chapter or explorer.
- Foundational Scripture.
- Relevant manuscript excerpt.
- Content classification.
- Existing editorial flags.
- Related artwork.
- Proposed correction, if necessary.
- Approve, correct or defer decision.
- Content version and checksum.

Do not request blanket approval of unseen content.

Present the review pack in manageable batches.

Do not record approval until David George explicitly supplies his decision.

## 5. Artwork review pack

Prepare a consolidated inspection pack containing all eleven original plates and any additional supplied illustrations.

Include the actual affected image, identified defect, required correction and associated Scripture.

Maintain all ten correction-register entries.

Treat David George's reviewer assignment as proposed until confirmed.

Do not close a correction merely because an explanatory caption exists.

## 6. Epilogue resource imports

Prepare to receive the actual Rod and Dove cinematic artwork and subsequent epilogue deliverables.

For each supplied file:

- Verify bytes.
- Calculate checksum.
- Record provenance.
- Assign version.
- Associate with the epilogue.
- Preserve protected delivery.
- Register as pending review.

Do not fabricate missing files.

Do not alter the canonical ten-chapter registry.

## 7. Authenticated verification

Prepare a concise manual walkthrough for the editor preview at localhost:3111.

Group checks by route and viewport.

Complete the outstanding visual matrix using actual evidence.

Verify editor and authenticated non-editor access separately.

Specifically test an authorised download through the corrected resource resolver.

Confirm the downloaded file checksum matches the registered source.

Do not request credentials through chat or commit credentials.

## 8. Document and PDF review

Prepare the thirteen outstanding PDFs and workbook materials for human inspection.

Where local tooling permits, perform text extraction and render inspection as supporting evidence.

Do not mark visual, contextual or editorial review complete solely from extracted text.

Record actual discrepancies and affected resource versions.

## 9. Translation permissions

Prepare a territory-and-format-specific Scripture permissions assessment.

Distinguish:

- Website publication.
- Downloadable PDFs.
- Printed books.
- Commercial distribution.
- United Kingdom distribution.
- Other intended territories.

Use authoritative rights-holder information.

Record any necessary permission request.

Do not assume permission has been granted.

## 10. Integration readiness

Retain the read-only integration findings:

- Main SHA: `297352d2` at Phase 06 inspection.
- Atlas baseline: `c4169f9d`.
- Reported merge base: `d564ce13`.
- Relevant production SHA: `19ff97b7`.
- Predicted conflict: `vercel.json`.

Refresh these values before any future integration authorisation.

Inspect the complete deployment configuration and cron definitions.

Do not blindly combine cron entries.

Ensure existing article publishing and operational schedules remain protected.

Do not merge, rebase or cherry-pick into main.

## 11. Storage and publication architecture

Prepare an explicit decision brief for:

- Private resource storage.
- Protected editor access.
- Approved public resource delivery.
- Signed URL expiry.
- Resource versioning.
- Cache isolation.
- Approval revocation.
- Rollback.

Include estimated storage requirements based on actual inventory.

Do not provision infrastructure.

## 12. Release scope decision

Prepare two release-scope options:

Option A — Complete teaching platform, with essential epilogue resources approved and the documentary deferred.

Option B — Complete teaching and media collection, including the documentary before launch.

Recommend Option A for authorial consideration, not automatic approval.

Identify every deferred resource explicitly.

## 13. Acceptance criteria

EV-ATLAS-06R may close only when:

- Every release blocker has an evidence-backed disposition.
- All mandatory theological decisions are recorded.
- Required artwork corrections are verified.
- Required visual evidence exists.
- Authorised downloads are proven.
- Non-editor access restrictions are proven.
- Required permissions are resolved.
- Integration and storage decisions are authorised.
- The initial publication manifest is approved.

Return HOLD if any mandatory blocker remains unresolved.

## 14. Operational boundary

No production merge.
No deployment.
No database migration.
No infrastructure provisioning.
No scheduler changes.
No social connector changes.
No publication of draft content.

Do not start EV-ATLAS-07 without explicit authorisation.

Soli Deo Gloria.
