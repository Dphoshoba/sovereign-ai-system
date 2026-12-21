# EV-ATLAS-02 — Ten Illustrated Teaching Chapters

**Programme:** Echoes & Visions Interactive Biblical Atlas  
**Project:** From Creation to Eternity  
**Author:** David George  
**Phase:** 02 of 07  
**Authorisation:** Conditional GO — development only

> Archived phase specification — reproduced as issued. Import record: `import-reconciliation.md`. Verification results: `EV-ATLAS-02-acceptance-report.md`.

## 1. Accepted baseline

EV-ATLAS-01 is conditionally accepted.

- Repository: `echoes-visions-nextjs-cta`
- Foundation branch: `hermes/ev-atlas-01-foundation`
- Accepted baseline: `3f0915d6`
- Implementation commit: `1d64603f`
- Production lineage base: `19ff97b7`
- Foundation tests: 19/19 PASS

Create an isolated Phase 02 branch from the accepted foundation.

Suggested branch:

`hermes/ev-atlas-02-teaching-chapters`

Do not merge, deploy or reconcile divergent production branches without separate authorisation.

## 2. Mission

Import and structure the ten teaching chapters from the supplied From Creation to Eternity master manuscript.

Transform the manuscript into a responsive, accessible and governed digital teaching experience.

Preserve its theological substance, chapter sequence, Scripture references and editorial qualifications.

## 3. Source authority

Primary source:

`From_Creation_to_Eternity_Revised_Master.docx`

Supporting sources, when supplied:

- Revised Master PDF
- Companion Bible Study Workbook
- Corrected Teaching Atlas PDF
- 108-slide Teaching Presentation
- Selected original illustrations

Record the filename, source version, checksum and extraction date.

Do not fabricate unavailable content.

Do not silently reconcile conflicting source statements. Record discrepancies for editorial review.

If the primary manuscript is unavailable, return HOLD for content import rather than inventing chapters.

## 4. Chapter import

Import the ten established chapters:

1. The Master Timeline
2. The Promised Seed
3. The Covenants of God
4. The Blood
5. The Priesthood
6. The Dwelling of God
7. Salvation
8. The Kingdom of God
9. Paradise Lost to Paradise Restored
10. Jesus Christ — The Centre

Use the existing canonical chapter identifiers and slugs.

Preserve:

- Chapter titles and subtitles.
- Teaching summaries.
- Foundational Scriptures.
- Exposition and theological comparisons.
- Biblical progressions.
- Discussion questions.
- Practical applications.
- Editorial qualifications.
- Related chapter references.
- Illustration references.
- Source provenance.

Produce an import reconciliation report demonstrating what was imported, omitted, transformed or flagged.

## 5. Chapter experience

Implement reusable components for:

- Chapter hero and introduction.
- Reading progress.
- Chapter contents navigation.
- Scripture reference panels.
- Teaching sections.
- Comparison tables.
- Biblical progression diagrams.
- Illustration viewer.
- Key theological truths.
- Personal reflection.
- Group discussion.
- Practical application.
- Previous and next chapter navigation.
- Related teaching resources.

Use server components where appropriate. Introduce client components only where interaction requires them.

## 6. Illustration governance

Original illustrations contain known editorial inaccuracies.

Do not classify an illustration as verified merely because it has been imported.

Maintain explicit artwork states:

- Unavailable
- Imported
- Pending review
- Corrections required
- Verified
- Approved

Known correction areas include:

- Unsupported chromosome claims.
- Traditional interpretation of Luke's genealogy.
- Moses as mediator and Aaron as high priest.
- Abraham's substitute as a ram.
- The anchor within the heavenly veil.
- Solomon's Temple as a fixed earthly sanctuary.
- God's unchanging sovereignty.
- The New Jerusalem having no need of the sun or moon.

Use accurate, typeset teaching text rather than relying on lettering embedded within images.

Unverified artwork must not be exposed through public routes or public asset URLs.

## 7. Biblical authority

Extend the established EV-BIBLE-AUTHORITY-001 integration without weakening existing policies.

Preserve the distinction between:

- Explicit scriptural statements.
- Theological interpretations.
- Traditional interpretations.
- Illustrative typology.
- Practical applications.

The former sacrifices could not take away sins. Christ offered the perfect sacrifice once for all and obtained eternal redemption.

Preserve this central teaching throughout the atlas.

Do not represent automated checks as theological certification.

## 8. Editorial workflow

All imported chapters must initially remain drafts.

Reuse the existing editorial approval infrastructure wherever suitable.

Before introducing database-backed approval:

- Inspect existing models and approval services.
- Document the proposed architecture.
- Identify any schema changes.
- Establish migration and rollback requirements.
- Obtain separate approval for production database changes.

Maintain fail-closed behaviour across chapter pages, metadata, search, sitemap, images and resources.

Human editorial approval remains mandatory.

## 9. Accessibility

Retain the verified Phase 01 colour pairs.

Mandatory:

- Dark text on light backgrounds.
- Light text on dark backgrounds.
- WCAG AA contrast.
- No gold body text on cream backgrounds.
- Accessible tables.
- Keyboard navigation.
- Visible focus indicators.
- Meaningful alternative text.
- Responsive chapter navigation.
- Mobile, tablet and desktop compatibility.

Verify rendered pages in both light and dark modes.

Do not rely solely on colour-token unit tests.

## 10. Testing

Retain all 19 foundation tests.

Add coverage for:

- Manuscript import completeness.
- Source provenance.
- Chapter rendering.
- Scripture reference validation.
- Missing illustration handling.
- Unapproved illustration protection.
- Draft content protection.
- Previous and next navigation.
- Invalid chapter slugs.
- Editorial state transitions.
- Resource availability.
- Existing platform regressions.

Run full-repository type checking and scoped linting.

Record actual results without assuming success.

## 11. Operational safeguards

Do not modify:

- Production databases.
- Existing article publishing workflows.
- Social connectors.
- Scheduled operations.
- Autonomous agent execution.
- Production deployment settings.

Use the isolated development environment.

Document the existing Windows/Linux native dependency workaround. Do not introduce unnecessary dependency changes.

Do not copy credentials into tracked files.

## 12. Acceptance evidence

Return:

1. Repository and branch.
2. Starting and ending commit SHA.
3. Source manuscript checksum.
4. Ten-chapter import reconciliation.
5. Chapter content completeness.
6. Scripture reference counts.
7. Illustration inventory and review states.
8. Editorial governance verification.
9. Anonymous access and asset protection results.
10. Mobile, tablet and desktop screenshots.
11. Light and dark mode verification.
12. Test, type-check and lint results.
13. Existing platform regression results.
14. Outstanding editorial issues.
15. Production impact confirmation.
16. GO or HOLD recommendation for EV-ATLAS-03.

Update the cumulative programme documentation under:

`docs/biblical-atlas/`

Create:

`docs/biblical-atlas/EV-ATLAS-02.md`

Preserve the Phase 01 acceptance report.

## 13. Completion boundary

Phase 02 is complete when all ten source-derived teaching chapters are available in a protected editorial preview, with verified rendering, provenance and fail-closed publication controls.

Interactive timeline and genealogy explorers belong to Phase 03.

Do not merge or deploy.

Return the acceptance report and await review.

**Soli Deo Gloria — To God Alone Be the Glory.**
