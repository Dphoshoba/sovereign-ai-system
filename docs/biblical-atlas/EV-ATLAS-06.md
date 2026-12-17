# EV-ATLAS-06 — Comprehensive Verification and Publication Readiness

**Programme:** Echoes & Visions Interactive Biblical Atlas  
**Project:** From Creation to Eternity  
**Author:** David George  
**Phase:** 06 of 07  
**Authorisation:** Conditional GO — verification and controlled remediation only

> Archived phase specification — reproduced as issued. Results: `EV-ATLAS-06-acceptance-report.md` and the registers named in §13.

## 1. Accepted baseline

EV-ATLAS-05 is conditionally accepted based on the supplied implementation report.

- Repository: `echoes-visions-nextjs-cta`
- Branch: `hermes/ev-atlas-05-gallery-resources`
- Implementation SHA: `0e7dada0`
- Acceptance SHA: `8b9fbc9d`
- Atlas tests: 128/128 PASS
- Platform regressions: zero reported against baseline
- Existing platform failures: 11 documented
- Type-check: PASS
- ESLint: PASS
- Working tree: clean

Create an isolated branch from `8b9fbc9d`.

Suggested branch:

`hermes/ev-atlas-06-comprehensive-verification`

Use the established `ev-atlas-phase-workflow` skill and its verification reference.

## 2. Mission

Transition the Biblical Atlas from feature development to comprehensive verification, controlled correction and publication readiness.

Do not introduce unrelated features.

Consolidate all outstanding issues from Phases 01–05 and 04A.

## 3. Verification control register

Create a master verification register with seven gates:

- V1 — Scriptural accuracy.
- V2 — Theological integrity.
- V3 — Editorial and resource consistency.
- V4 — Artwork, visual and accessibility verification.
- V5 — Technical integrity and performance.
- V6 — Security and publication governance.
- V7 — Integration and operational readiness.

Each verification item must record:

- Unique identifier.
- Requirement.
- Affected chapter, explorer or resource.
- Verification method.
- Evidence location.
- Responsible reviewer.
- Status.
- Outstanding action.
- Release-blocking classification.

Use explicit statuses:

- Not started.
- In progress.
- PASS.
- FAIL.
- BLOCKED.
- Not applicable.

Do not equate automated verification with human approval.

## 4. V1 — Scriptural accuracy

Verify all Scripture references and quotations across:

- Ten canonical chapters.
- Timeline explorer.
- Matthew genealogy.
- Luke genealogy.
- Selected lineage milestones.
- Covenant explorer.
- Six additional theological explorers.
- The Rod of His Strength epilogue.
- Artwork captions.
- Teaching resource files.

Check:

- Book names.
- Chapter and verse ranges.
- Quotation accuracy.
- Translation consistency.
- Contextual relevance.
- Elided continuation references.
- Scripture links.
- Genealogical ordering.
- Repeated-name disambiguation.

Independently compare genealogy datasets against the source passages, not solely the existing parser and its snapshots.

Clarify whether reported person counts include Jesus, God, named women, spouses and repeated names.

Verify source attribution and applicable Scripture translation permissions for intended publication territories and distribution formats.

Do not modify Scripture wording to fit a theological interpretation.

Produce a Scripture verification register.

## 5. V2 — Theological integrity

Consolidate all editorial and theological flags from earlier phases.

Preserve distinctions between:

- Explicit biblical statements.
- Theological synthesis.
- Traditional interpretation.
- Illustrative typology.
- Practical application.
- Future prophetic interpretation.

Mandatory review areas:

1. The promised Seed.
2. Matthew and Luke genealogies.
3. The incarnation and prepared body.
4. The five principal covenants.
5. Former sacrifices and Christ's perfect sacrifice.
6. Christ's everlasting priesthood.
7. The promise and oath.
8. The anchor within the heavenly veil.
9. The dwelling of God.
10. The Ark of Salvation.
11. God's unchanging sovereignty.
12. Present and future Kingdom realities.
13. Paradise restored.
14. The Rod of His Strength.

For the epilogue, verify the relationship between Psalm 110, Acts 2:33, Hebrews 12:22–24 and 1 Corinthians 15:24–28.

Preserve the Holy Spirit as a divine Person.

The rod's identification with the Spirit's execution of Christ's authority must remain explicitly classified as theological synthesis.

Do not imply coercive political conquest or guaranteed immunity from suffering.

Do not claim automated theological certification.

David George remains the designated authorial reviewer, subject to explicit confirmation of individual review decisions.

## 6. V3 — Editorial and resource consistency

Inspect the actual files in the resource registry.

Verify:

- Chapter titles.
- Chapter ordering.
- Scripture references.
- Terminology.
- Teaching progression.
- Illustration captions.
- Workbook exercises.
- PowerPoint content.
- Presentation notes.
- Poster content.
- File integrity.
- Version relationships.
- Source attribution.
- Copyright and distribution permissions.

Compare resources against the approved manuscript baseline.

Do not silently overwrite originals.

Where correction is necessary, create a new version and record its relationship to the previous version.

Distinguish draft, corrected, verified and approved editions.

Review the epilogue resource collection separately.

Import the newly generated Rod and Dove artwork only after the actual file is supplied and checksummed.

Register missing epilogue deliverables honestly.

## 7. V4 — Artwork and visual verification

Review all eleven existing plates and any subsequently supplied illustrations.

Consolidate the ten known artwork corrections.

Assign each correction to an identified reviewer.

Prepare an artwork-by-artwork inspection sheet with:

- Asset identifier.
- Original version.
- Known defect.
- Required correction.
- Corrected version.
- Scripture references.
- Reviewer decision.
- Evidence.

Do not treat an explanatory caption as correction of an inaccurate image.

### Authenticated visual verification

Complete the existing visual-verification matrix for Phases 01–05 and 04A.

Required viewport categories:

- Mobile: approximately 390 pixels.
- Tablet: approximately 768 pixels.
- Desktop: approximately 1440 pixels.

Verify light and dark modes.

Inspect:

- Atlas landing page.
- All ten chapter pages.
- Timeline explorer.
- Genealogy explorer.
- Covenant explorer.
- All theological explorers.
- The Rod of His Strength.
- Illustration gallery.
- Resource centre.
- Protected artwork viewer.
- Protected download experience.

Check:

- Text contrast.
- Typography.
- Diagram legibility.
- Responsive layout.
- Keyboard navigation.
- Visible focus.
- Screen-reader semantics.
- Accessible alternatives.
- Image loading.
- Navigation.
- Page-level overflow.

Use actual screenshots and interaction evidence.

If automated browser verification fails, provide a reproducible manual walkthrough.

Do not infer visual success from automated markup tests.

## 8. V5 — Technical integrity

Retain all 128 existing atlas tests.

Add verification and regression tests where justified.

Run:

- Complete atlas suite.
- Full-repository type-check.
- Scoped ESLint.
- Production-equivalent build in an isolated environment.
- Route and link integrity checks.
- Resource checksum verification.
- Performance inspection.
- Full-platform baseline comparison.

Use the established ext4 dual-worktree regression protocol.

Document the 11 existing environment-related failures separately.

Do not describe the entire platform test suite as passing while failures remain.

Determine whether any existing failure represents a release risk rather than merely an unrelated baseline defect.

Use the clean generated-types protocol.

## 9. V6 — Security and governance

Verify all editor-gated routes and protected endpoints.

Test:

- Anonymous access.
- Authenticated non-editor access.
- Authorised editor access.
- Unknown identifiers.
- Directory traversal.
- Unapproved resource access.
- Static asset exposure.
- Metadata leakage.
- Search and sitemap exposure.
- Safe response headers.
- Resource delivery containment.
- Cache isolation.
- Publication eligibility.
- Fail-closed behaviour.

Inspect the proposed public release architecture.

Determine whether an explicit persisted approval mechanism is required for production publication.

Do not introduce production database migrations without separate authorisation.

Prepare an approval-state transition plan and rollback procedure if additional persistence is necessary.

## 10. V7 — Integration and operational readiness

Investigate the divergent repository lineage between the atlas baseline and current `origin/main`.

Perform read-only analysis first.

Document:

- Current main SHA.
- Atlas branch SHA.
- Relevant production deployment SHA.
- Merge base.
- Divergent commits.
- Potential conflicts.
- Biblical authority dependencies.
- Existing platform changes.
- Proposed integration strategy.
- Rollback strategy.

Do not merge, rebase or cherry-pick into main without explicit approval.

Prepare a production storage proposal for protected and approved resources.

Review the previously documented private Supabase bucket and signed-URL broker architecture.

Verify that production packaging will not inadvertently expose draft binaries.

Do not provision infrastructure during this phase without separate authorisation.

## 11. Publication release scope

Prepare a proposed release manifest identifying:

- Approved teaching chapters.
- Approved explorers.
- Approved artwork.
- Approved downloadable resources.
- Resources intentionally deferred.
- Editorially blocked resources.
- Missing resources.
- Required public navigation changes.

Keep the ten canonical chapters intact.

Register The Rod of His Strength separately as the concluding epilogue.

Any proposal to defer a resource must be explicit and submitted for authorial approval.

## 12. Controlled remediation

Corrections may be implemented within the isolated verification branch when they are:

- Directly related to a documented verification failure.
- Within the approved programme scope.
- Supported by evidence.
- Reversible.
- Accompanied by appropriate tests.

Theological disputes and material editorial changes require human review.

Do not silently resolve ambiguous theological questions.

## 13. Documentation

Update the cumulative programme record and reusable workflow skill.

Create:

- `docs/biblical-atlas/EV-ATLAS-06.md`
- `docs/biblical-atlas/EV-ATLAS-06-acceptance-report.md`
- `docs/biblical-atlas/master-verification-register.md`
- `docs/biblical-atlas/scripture-verification-register.md`
- `docs/biblical-atlas/theological-review-register.md`
- `docs/biblical-atlas/editorial-reconciliation-report.md`
- `docs/biblical-atlas/security-verification-report.md`
- `docs/biblical-atlas/integration-readiness-report.md`
- `docs/biblical-atlas/proposed-release-manifest.md`
- `docs/biblical-atlas/release-blockers.md`

Update the existing artwork correction register, resource inventory and visual-verification matrix.

## 14. Acceptance report

Return:

1. Repository and branch.
2. Starting and ending SHAs.
3. Verification results for V1–V7.
4. Scripture verification results.
5. Theological review results.
6. Editorial reconciliation results.
7. Artwork correction status.
8. Actual authenticated visual evidence.
9. Resource verification results.
10. Automated test results.
11. Definitive type-check, lint and build results.
12. Baseline regression comparison.
13. Security verification results.
14. Repository integration analysis.
15. Proposed production storage architecture.
16. Proposed release manifest.
17. Outstanding blockers and responsible reviewers.
18. Production impact confirmation.
19. GO or HOLD recommendation for EV-ATLAS-07.

## 15. Acceptance gate

Phase 06 must not recommend production release while any mandatory verification gate remains unresolved.

If human review or missing resources prevent completion, return an evidence-backed HOLD with the precise remaining actions.

Do not manufacture approvals or mark unavailable evidence as verified.

## 16. Operational boundary

Do not merge or deploy.

Do not modify production databases, schedulers, social connectors, autonomous agents or article publishing workflows.

Do not provision production infrastructure.

Do not publish draft artwork or resources.

Return the acceptance report and await explicit release authorisation.

**Soli Deo Gloria — To God Alone Be the Glory.**
