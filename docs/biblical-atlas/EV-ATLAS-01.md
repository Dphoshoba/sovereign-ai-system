# EV-ATLAS-01 — Foundation and Content Architecture

**Programme:** Echoes & Visions Interactive Biblical Atlas  
**Project:** From Creation to Eternity  
**Author:** David George  
**Phase:** 01 of 07  
**Operating mode:** Development and verification only

> Archived phase specification — reproduced as issued. Implementation record: `README.md`. Verification results: `acceptance-report.md`.

## 1. Mission

Establish the technical and content foundation for an interactive biblical teaching atlas within the existing Echoes & Visions Next.js platform.

The atlas must reveal Jesus Christ as the centre of God's redemptive plan, from Creation to Eternity.

## 2. Preflight inspection

Before making changes:

- Identify the current repository, branch, HEAD and working-tree status.
- Inspect the existing Next.js architecture, routing, authentication and content management.
- Identify reusable components, design tokens and accessibility standards.
- Review existing biblical authority and editorial governance policies.
- Identify potential conflicts with existing routes.
- Preserve unrelated changes.
- Establish a dedicated development branch.
- Do not modify production databases, scheduled tasks, social connectors or publishing workflows.

## 3. Proposed route architecture

```text
/biblical-atlas
/biblical-atlas/[slug]
/biblical-atlas/timeline
/biblical-atlas/genealogies
/biblical-atlas/covenants
/biblical-atlas/resources
```

Validate these routes against the actual repository before implementation.

## 4. Canonical chapter registry

Create a typed, version-controlled content registry containing these ten chapters:

| ID | Chapter | Slug |
|---|---|---|
| 01 | The Master Timeline | master-timeline |
| 02 | The Promised Seed | promised-seed |
| 03 | The Covenants of God | covenants-of-god |
| 04 | The Blood | the-blood |
| 05 | The Priesthood | priesthood |
| 06 | The Dwelling of God | dwelling-of-god |
| 07 | Salvation | salvation |
| 08 | The Kingdom of God | kingdom-of-god |
| 09 | Paradise Lost to Paradise Restored | paradise-restored |
| 10 | Jesus Christ — The Centre | jesus-christ-the-centre |

Each chapter must support:

- Unique identifier and slug.
- Title and subtitle.
- Chapter sequence.
- Teaching summary.
- Foundational Scriptures.
- Detailed teaching sections.
- Biblical timelines.
- Comparison tables.
- Illustrations and alternative text.
- Discussion questions.
- Practical applications.
- Related chapters.
- Downloadable resources.
- Editorial review status.
- Scripture verification status.
- Artwork verification status.
- Content version and provenance.

Use the existing master manuscript as the authoritative teaching source when supplied. Do not invent missing manuscript content.

## 5. Suggested module structure

Adapt this structure to existing repository conventions:

```text
app/biblical-atlas/
  page.tsx
  [slug]/page.tsx

components/biblical-atlas/
  AtlasHero.tsx
  ChapterCard.tsx
  ChapterNavigation.tsx
  ScriptureReference.tsx
  TeachingSection.tsx
  IllustrationViewer.tsx
  ResourceCard.tsx

lib/biblical-atlas/
  types.ts
  registry.ts
  validation.ts
  publication-guard.ts

content/biblical-atlas/
  chapters/
  timelines/
  genealogies/
  covenants/
  resources/

docs/biblical-atlas/
  README.md
  EV-ATLAS-01.md
  editorial-standards.md
  acceptance-report.md
```

Do not introduce a new database or unnecessary dependencies during this phase.

## 6. Biblical authority requirements

Preserve the following established theological distinctions:

1. The former sacrifices could not take away sins. Christ's perfect sacrifice obtains eternal redemption — Hebrews 9–10.
2. Christ was conceived by the Holy Ghost and born of the virgin Mary. Unsupported chromosome claims must not be published.
3. Matthew traces the genealogy through Solomon and Luke through Nathan. The maternal-line interpretation of Luke must be identified as traditional interpretation.
4. Moses mediated the Mosaic Covenant; Aaron served as high priest.
5. Abraham's sacrificial substitute was a ram — Genesis 22:13.
6. The anchor of the soul enters within the heavenly veil — Hebrews 6:19–20.
7. God's sovereignty was never lost; humanity's delegated dominion was affected by sin.
8. Distinguish explicit Scripture, theological interpretation and illustrative typology.
9. Salvation does not imply immunity from all present earthly suffering.
10. Christ's sacrifice is completed, while His everlasting priesthood continues.

Use KJV as the default Scripture translation for this collection, subject to existing platform policies and applicable publication permissions.

## 7. Editorial governance

All newly imported atlas content begins in draft status.

Implement fail-closed publication eligibility.

Public chapter availability must require:

- Human editorial approval.
- Scripture verification.
- Artwork verification where applicable.
- Valid chapter metadata.
- No unresolved publication-blocking issues.

Do not allow draft content to leak through public routes, metadata, search indexes, sitemaps or downloadable resources.

The existing editorial governance system takes precedence where applicable.

## 8. Visual identity and accessibility

Use the existing Echoes & Visions design system with the following atlas identity:

- Royal navy: `#0B1930`
- Gold: `#D4AF37`
- Cream: `#FFF8E7`
- Dark text: `#111827`
- Light text: `#FFFFFF`

Mandatory accessibility requirements:

- Dark text on light panels.
- Light text on dark panels.
- Explicit foreground and background colour pairing.
- WCAG AA contrast compliance.
- Keyboard-accessible navigation.
- Visible focus indicators.
- Responsive mobile, tablet and desktop layouts.
- Alternative text for meaningful illustrations.
- No essential teaching conveyed by colour alone.

Prevent the low-contrast lettering defects encountered in earlier teaching handouts.

## 9. Foundation implementation

Implement:

- Typed chapter registry.
- Registry validation.
- Publication eligibility guard.
- Protected atlas landing-page preview.
- Ten chapter navigation cards.
- Reusable Scripture-reference component.
- Responsive atlas navigation.
- Placeholder resource manifest with explicit unavailable states.
- Automated tests.
- Programme documentation.

Do not publish placeholder chapters or provide broken resource links.

## 10. Verification

Verify:

- Exactly ten unique chapter identifiers.
- Exactly ten unique chapter slugs.
- Correct chapter sequence.
- Invalid registry entries rejected.
- Unapproved content inaccessible publicly.
- Missing resources handled safely.
- Mobile navigation functional.
- Light and dark mode contrast.
- Type checking, linting and relevant tests.
- No regressions in existing public routes.
- No changes to production deployment or scheduled operations.

## 11. Documentation

Maintain a cumulative programme record at:

`docs/biblical-atlas/README.md`

Record implementation decisions, theological safeguards, verification results, completed steps, unresolved issues and subsequent phase requirements.

Future phases must build upon this record rather than repeat completed work.

## 12. Required completion report

Return:

- Repository and branch.
- Starting and ending commit SHA.
- Files created and modified.
- Architecture decisions.
- Chapter registry status.
- Publication guard results.
- Accessibility verification.
- Test results.
- Existing platform regression results.
- Outstanding blockers.
- Production impact confirmation.
- GO or HOLD recommendation for EV-ATLAS-02.

Do not merge, deploy or activate public atlas routes without explicit approval.

**End state:** A verified, protected foundation ready for importing the ten teaching chapters.

**Soli Deo Gloria — To God Alone Be the Glory.**
