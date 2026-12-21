# M11 Task Plan — Education, Publishing and Distribution Readiness

Spec: `../EV-ATLAS-M11.md` (archived verbatim). Branch: `hermes/ev-atlas-m11` (from origin/main `91f98df3`). Production SEALED + HOLD; `publicationEligible:false` throughout.

## Phases

- [x] M11-01 Baseline & governance — COMPLETE (see findings; commit below)
- [ ] M11-02 Free Biblical Education Experience (public draft surfaces, protected + non-indexable) — IN PROGRESS
- [ ] M11-03 Premium Publication Catalogue (9 product families, proposals only)
- [ ] M11-04 Digital Storefront & Entitlements (local prototype, synthetic products, no live payments)
- [ ] M11-05 Print-on-Demand comparison (DELEGATED child A → m11-05-pod-comparison.md)
- [ ] M11-06 Multimedia/documentary blueprint (DELEGATED child B → m11-06-multimedia-blueprint.md)
- [ ] M11-07 Ministry & institutional distribution strategy (DELEGATED child C → m11-07-ministry-distribution.md)
- [ ] M11-08 Security Phase 0 (read-only encryption inventory) + full verification suite on new preview surfaces
- [ ] M11-09 Consolidated readiness report (single deliverable)

## Ground rules (from spec + sealed governance)

- No production deploy, no public publication, no live payments, no external correspondence, no spend, no credential rotation.
- Nothing fabricated: provider capabilities, permissions, prices = researched/proposed with sources or marked ⬜.
- Draft public surfaces: protected (gate) + non-indexable (noindex) until launch authorisation.
- Reuse before new deps; root-cause fixes; one consolidated report at the end.
- Docs live in docs/biblical-atlas/m11/; branch commits only (never main — main pushes redeploy production unless ops-allowlisted).

## Errors Encountered

| Error | Attempt | Resolution |
|-------|---------|------------|
| release-blockers patch missed (main copy differs from phase-branch copy) | 1 | Phase-branch closure edits never landed on main; patched main's actual line |
| verify_regen_collection ModuleNotFoundError pypdf | 1 | Recreated scratch venv per skill recipe |
