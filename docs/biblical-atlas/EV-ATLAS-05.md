# EV-ATLAS-05 — Illustration Gallery and Resource Centre

**Programme:** Echoes & Visions Interactive Biblical Atlas  
**Project:** From Creation to Eternity  
**Author:** David George  
**Phase:** 05 of 07  
**Authorisation:** Conditional GO — isolated development only

> Archived phase specification — reproduced as issued. Verification results: `EV-ATLAS-05-acceptance-report.md`. Registers: `resource-inventory.md`, `artwork-correction-register.md`, `resource-delivery-architecture.md`.

## 1. Accepted baseline

EV-ATLAS-04/04A is conditionally accepted based on the supplied engineering report.

- Repository: `echoes-visions-nextjs-cta`
- Branch: `hermes/ev-atlas-04-theological-explorers`
- Implementation SHA: `b2a2096c`
- Acceptance SHA: `8d673576`
- Automated tests: 105/105 PASS
- Full-repository type-check: PASS
- ESLint: PASS
- Working tree: clean

Create an isolated branch from `8d673576`.

Suggested branch:

`hermes/ev-atlas-05-gallery-resources`

Use the newly established `ev-atlas-phase-workflow` skill and its verification reference.

Retain all previous safeguards and outstanding verification dependencies.

## 2. Mission

Establish an integrated illustration gallery and teaching resource centre for the entire Biblical Atlas.

Connect the ten canonical chapters and The Rod of His Strength epilogue to their corresponding illustrations, downloadable resources and teaching experiences.

## 3. Route architecture

Implement:

```text
/biblical-atlas/gallery
/biblical-atlas/resources
```

Add protected resource-serving endpoints where required.

Reuse the existing protected artwork endpoint wherever practical.

Do not introduce unnecessary infrastructure or dependencies.

## 4. Canonical illustration registry

Extend the existing artwork inventory.

Each illustration must support:

- Unique identifier.
- Title.
- Associated chapter or epilogue.
- Description.
- Alternative text.
- Original source.
- File checksum.
- File format.
- Dimensions.
- Version.
- Scripture references.
- Theological classification.
- Known inaccuracies.
- Correction history.
- Editorial review status.
- Artwork verification status.
- Publication eligibility.

Retain all eleven imported plates and their existing review states.

Do not overwrite original illustrations with corrected versions.

Maintain explicit version relationships.

## 5. Illustration gallery

Implement:

- Responsive illustration grid.
- Chapter and theme filtering.
- Accessible image enlargement.
- Full-screen viewing.
- Keyboard navigation.
- Previous and next illustration controls.
- Scripture reference panels.
- Related chapter navigation.
- Editorial status indicators.
- Original and corrected version comparison where available.

Display accurate typeset captions alongside artwork.

Do not rely on text embedded within generated illustrations as the authoritative teaching source.

## 6. Artwork correction register

Create a consolidated register of known artwork issues.

Include:

- Unsupported chromosome claims.
- Traditional interpretation of Luke's genealogy.
- Moses as mediator and Aaron as high priest.
- Abraham's sacrificial substitute as a ram.
- The anchor entirely within the heavenly veil.
- Solomon's Temple as a fixed earthly sanctuary.
- God's unchanging sovereignty.
- The New Jerusalem having no need of the sun or moon.
- The distinction between repeated sacrifices and Christ's perfect sacrifice.
- Any additional discrepancies identified in previous phases.

Record affected asset identifiers, required corrections, responsible reviewer and verification status.

Do not automatically approve corrected assets.

## 7. Teaching resource registry

Create a typed registry for:

- Master Word manuscript.
- Illustrated master PDF.
- Companion workbook Word edition.
- Companion workbook PDF edition.
- Ten-page teaching poster collection.
- Individual teaching posters.
- Master 108-slide PowerPoint.
- Ten individual PowerPoint presentations.
- Presentation ZIP collections.
- Future epilogue teaching resources.
- Future documentary resources.

Each resource must include:

- Unique identifier.
- Title.
- Description.
- Resource category.
- File format.
- File size.
- Checksum.
- Version.
- Source provenance.
- Associated chapters.
- Editorial status.
- Availability.
- Publication eligibility.

Distinguish missing, imported, pending-review, approved and superseded resources.

Do not create broken download links.

Do not claim a file exists unless its bytes have been located and verified.

## 8. Resource centre experience

Implement:

- Resource category filters.
- Chapter-based filtering.
- Resource search.
- File format indicators.
- Actual file sizes.
- Download availability.
- Related teaching links.
- Version information.
- Accessible download controls.

Provide clear sections for:

1. Books and manuscripts.
2. Illustrated teaching posters.
3. Bible study workbooks.
4. PowerPoint presentations.
5. Individual chapter resources.
6. Interactive teaching tools.
7. Concluding epilogue resources.

Unavailable resources must have honest availability states.

## 9. Protected resource delivery

All unapproved resources remain outside publicly accessible asset directories.

Require editor authentication and authorisation for draft resource downloads.

Prevent:

- Anonymous downloads.
- Directory traversal.
- Arbitrary file access.
- Identifier manipulation.
- Public exposure through static asset URLs.
- Draft metadata leakage.
- Unapproved resource indexing.

Use an allowlisted resource registry.

Validate file paths and expected file types.

Use appropriate response headers and safe download filenames.

Do not weaken the existing artwork protection route.

Do not expose private source paths or credentials.

## 10. The Rod of His Strength — concluding resource collection

Register a separate epilogue resource collection without altering the canonical ten-chapter registry.

Title:

**The Rod of His Strength — From Heavenly Zion to the Nations of the Earth**

Prepare resource entries for:

- Comprehensive concluding teaching manuscript.
- Cinematic master illustration.
- High-contrast teaching poster.
- Dedicated PowerPoint presentation.
- Interactive theological diagram.
- Concluding documentary episode.

Import only resources actually supplied.

Mark missing deliverables as unavailable.

Do not fabricate completed artwork, documents or videos.

## 11. Epilogue illustration requirements

The concluding illustration must communicate:

- Heavenly Zion.
- Christ enthroned as King and everlasting High Priest.
- The rod of royal authority extending from Zion.
- The Holy Spirit's present ministry.
- The sea representing sin and its consequences.
- Humanity being liberated from darkness and bondage.
- The Ark of Salvation as illustrative refuge in Christ.
- The anchor itself secured within the heavenly veil.
- Nations and kings subject to Christ's authority.
- The willing people participating in Christ's mission.

Maintain the theological qualifications established in EV-ATLAS-04A.

The rod and Holy Spirit relationship is a theological synthesis.

The Holy Spirit is a divine Person.

Christ's present reign must be distinguished from future consummation.

The Church's mission must not be depicted as coercive political or military conquest.

## 12. Accessibility and design

Retain the verified colour pairings.

Mandatory:

- High-contrast text.
- Dark text on light backgrounds.
- Light text on dark backgrounds.
- No gold body text on cream backgrounds.
- Accessible image alternative text.
- Keyboard-accessible gallery controls.
- Visible focus indicators.
- Responsive resource cards.
- Accessible file download descriptions.
- Light and dark mode compatibility.

Extend the consolidated visual-verification matrix to include Phase 05.

Do not mark visual checks complete without actual evidence.

## 13. Performance

Inspect actual resource sizes.

Use appropriate thumbnail generation and lazy loading.

Avoid loading full-resolution artwork on gallery listing pages.

Avoid embedding large documents directly into initial page payloads.

Document proposed production storage and delivery architecture.

Do not provision external storage or modify production infrastructure without separate authorisation.

## 14. Automated testing

Retain all 105 existing tests.

Add tests covering:

- Illustration registry integrity.
- Resource registry integrity.
- Checksum verification.
- Missing file handling.
- Version relationships.
- Artwork correction states.
- Publication eligibility.
- Anonymous download rejection.
- Directory traversal rejection.
- Unknown resource identifiers.
- Safe filenames.
- Content-type validation.
- Chapter associations.
- Epilogue resource associations.
- Accessible gallery markup.
- Resource filtering.
- Existing platform regressions.

Use the clean type-check protocol established by `ev-atlas-phase-workflow`.

Record definitive test results separately from superseded background runs.

## 15. Documentation

Update the cumulative programme record.

Create:

```text
docs/biblical-atlas/EV-ATLAS-05.md
docs/biblical-atlas/EV-ATLAS-05-acceptance-report.md
docs/biblical-atlas/resource-inventory.md
docs/biblical-atlas/artwork-correction-register.md
docs/biblical-atlas/resource-delivery-architecture.md
```

Update:

`docs/biblical-atlas/visual-verification-matrix.md`

Preserve all prior editorial flags and release dependencies.

## 16. Required acceptance report

Return:

1. Repository and branch.
2. Starting and ending SHA.
3. Files created and modified.
4. Illustration inventory count.
5. Resource inventory count.
6. Available and unavailable resource counts.
7. Source checksum results.
8. Artwork correction register status.
9. Epilogue resource collection status.
10. Download protection verification.
11. Automated test results.
12. Definitive type-check and lint results.
13. Actual visual verification evidence.
14. Performance observations.
15. Outstanding editorial and release dependencies.
16. Production impact confirmation.
17. GO or HOLD recommendation for EV-ATLAS-06.

## 17. Operational boundary

Do not merge or deploy.

Do not modify production databases, schedulers, social connectors, autonomous agents or article publishing workflows.

Do not publish draft artwork or resources.

Do not undertake unrelated repository reconciliation.

Phase 06 will consolidate technical, theological, editorial, visual and operational verification.

Return the acceptance report and await review.

**Soli Deo Gloria — To God Alone Be the Glory.**
