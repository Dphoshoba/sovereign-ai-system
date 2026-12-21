# EV-ATLAS-03 — Interactive Timeline and Genealogy Explorers

**Programme:** Echoes & Visions Interactive Biblical Atlas  
**Project:** From Creation to Eternity  
**Author:** David George  
**Phase:** 03 of 07  
**Authorisation:** Conditional GO — isolated development only

> Archived phase specification — reproduced as issued. Source registers: `timeline-source-register.md`, `genealogy-source-register.md`. Verification results: `EV-ATLAS-03-acceptance-report.md`.

## 1. Accepted baseline

EV-ATLAS-02 is conditionally accepted based on the supplied implementation report.

- Repository: `echoes-visions-nextjs-cta`
- Branch: `hermes/ev-atlas-02-teaching-chapters`
- Implementation SHA: `34ef984a`
- Acceptance report SHA: `cf0abf0d`
- Tests: 41/41 PASS
- Imported chapters: 10
- Teaching sections: 67
- Structured Scripture references: 66
- Protected illustrated plates: 11
- Editorial flags: 7

Create an isolated branch from `cf0abf0d`.

Suggested branch:

`hermes/ev-atlas-03-timeline-genealogies`

Preserve all existing safeguards.

## 2. Mission

Build two interactive biblical exploration experiences:

- `/biblical-atlas/timeline`
- `/biblical-atlas/genealogies`

Connect both explorers to the existing ten-chapter registry and protected editorial preview.

## 3. Source authority

Use the imported master manuscript as the primary editorial source.

Additional timeline events, genealogical entries and teaching explanations may be developed directly from Scripture as new editorial content.

For every additional entry:

- Record its Scripture references.
- Identify it as newly developed content.
- Record its provenance.
- Distinguish explicit biblical statements from interpretation.
- Assign draft and unverified status.

Do not misrepresent newly developed content as imported manuscript material.

## 4. Interactive biblical timeline

Develop a typed timeline registry supporting:

- Event identifier.
- Title.
- Biblical era.
- Sequence.
- Scripture references.
- Teaching description.
- Related individuals.
- Related covenants.
- Related chapters.
- Chronological certainty.
- Event classification.
- Editorial status.
- Source provenance.

Include the major movements:

1. Eternal purpose.
2. Creation.
3. The Fall.
4. The promised Seed.
5. Noah and preservation.
6. Abraham and the promise.
7. Israel and the patriarchs.
8. Exodus and deliverance.
9. Moses and the Law.
10. David and the kingdom.
11. Prophetic revelation.
12. The incarnation.
13. Christ's earthly ministry.
14. The cross and resurrection.
15. The ascension and heavenly priesthood.
16. Pentecost and the Church.
17. The return of Christ.
18. New creation and eternity.

Avoid presenting disputed chronological dates as established facts.

Distinguish historical biblical events, promises, fulfilments and future prophetic consummation.

## 5. Timeline interactions

Implement:

- Expandable event cards.
- Era filtering.
- Scripture-reference navigation.
- Related chapter navigation.
- Selected event details.
- Accessible chronological progression.
- Responsive vertical layout for mobile.
- Desktop timeline navigation.
- Keyboard-accessible controls.

Do not require horizontal scrolling on mobile.

## 6. Genealogy explorer

Implement distinct, source-derived genealogical datasets:

- Matthew 1:1–17.
- Luke 3:23–38.
- Selected redemptive lineage milestones.

Preserve the actual scriptural sequence and distinguish selected milestones from complete genealogical records.

Provide:

- Individual person nodes.
- Parentage and lineage relationships.
- Scripture references.
- Biblical significance.
- Genealogical branch identification.
- Related chapter references.
- Editorial qualifications.
- Provenance.

Do not invent biographical information for individuals about whom Scripture provides only genealogical information.

## 7. Genealogy theological safeguards

Matthew traces the Davidic line through Solomon.

Luke traces the Davidic line through Nathan.

Preserve Matthew's identification of Joseph as the husband of Mary and Luke's wording concerning Joseph and Heli.

The interpretation that Luke records Mary's genealogy must be clearly identified as a traditional interpretation, not an explicit statement of the biblical text.

Do not assert that Luke's wording literally means son-in-law.

Christ was conceived by the Holy Ghost and born of the virgin Mary.

Do not include unsupported chromosome or blood-analysis claims.

Present the incarnation in accordance with Luke 1:34–35, John 1:14 and Hebrews 10:5–10.

## 8. Genealogy interactions

Implement:

- Matthew and Luke comparison views.
- Expandable lineage branches.
- Searchable individuals.
- Individual detail panels.
- Scripture navigation.
- Highlighted common ancestors.
- Selected milestone view.
- Accessible list alternative to visual diagrams.
- Mobile-friendly navigation.

Do not use a diagram that incorrectly implies consecutive generations where names have been omitted.

## 9. Governance and security

Retain all existing editorial and publication safeguards.

Both explorers remain editor-gated.

Prevent draft content exposure through:

- Public routes.
- API responses.
- Static assets.
- Metadata.
- Search indexes.
- Sitemaps.
- Downloadable resources.

Do not weaken the existing artwork protection route.

Do not introduce production database changes.

## 10. Accessibility

Retain the verified colour pairs.

Ensure:

- WCAG AA text contrast.
- Visible keyboard focus.
- Screen-reader-accessible controls.
- Accessible alternatives to visual diagrams.
- Responsive mobile, tablet and desktop layouts.
- No essential information conveyed by colour alone.
- Light and dark mode readability.

Carry forward the outstanding Phase 01 and Phase 02 authenticated visual verification requirements.

Do not mark screenshots as completed unless actual evidence exists.

## 11. Automated verification

Retain all 41 existing tests.

Add tests covering:

- Timeline registry integrity.
- Unique event identifiers.
- Correct event ordering.
- Scripture provenance.
- Genealogy dataset completeness against the selected translation.
- Relationship integrity.
- Duplicate-name disambiguation.
- Distinct Matthew and Luke branches.
- Selected milestone labelling.
- Filtering and navigation.
- Invalid identifiers.
- Draft access protection.
- Accessibility markup.
- Existing platform regression checks.

Run full-repository type checking and scoped linting.

Record actual results without assuming success.

## 12. Programme documentation

Update:

`docs/biblical-atlas/README.md`

Create:

- `docs/biblical-atlas/EV-ATLAS-03.md`
- `docs/biblical-atlas/EV-ATLAS-03-acceptance-report.md`
- `docs/biblical-atlas/timeline-source-register.md`
- `docs/biblical-atlas/genealogy-source-register.md`

Maintain the seven existing editorial flags.

Record the divergent repository lineage as an unresolved release dependency.

## 13. Acceptance report

Return:

- Repository and branch.
- Starting and ending SHA.
- Files created and modified.
- Timeline event count.
- Matthew genealogy entry count.
- Luke genealogy entry count.
- Scripture provenance results.
- Interaction verification.
- Automated test results.
- Type-check and lint results.
- Anonymous access protection.
- Actual visual verification evidence.
- Outstanding editorial issues.
- Production impact confirmation.
- GO or HOLD recommendation for EV-ATLAS-04.

## 14. Operational boundary

Do not merge or deploy.

Do not modify production databases, schedulers, social connectors, autonomous agents or article publishing workflows.

Do not perform unrelated repository reconciliation.

Return the acceptance report and await review.

**Soli Deo Gloria — To God Alone Be the Glory.**
