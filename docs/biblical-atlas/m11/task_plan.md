# M11 Task Plan — Education, Publishing and Distribution Readiness

Spec: `../EV-ATLAS-M11.md` (archived verbatim). Branch: `hermes/ev-atlas-m11` (from origin/main `91f98df3`). Production SEALED + HOLD; `publicationEligible:false` throughout.

## Phases

- [x] M11-01 Baseline & governance — COMPLETE (commit `ac0f0090`)
- [x] M11-02 Free Biblical Education Experience — BUILT; gates: atlas 187/187, tsc 0 (pre-store tree), eslint 0, anon 307×25 routes, editor smoke 10/10 surfaces (h1+banner+noindex). Pending: responsive/a11y capture, final tsc/build re-run incl. store files
- [x] M11-03 Premium Publication Catalogue — DRAFTED (`m11-03-product-catalogue.md`, proposals only)
- [~] M11-04 Storefront prototype — BUILT; unit+integration 13/13 on isolated postgres; dev-server transaction smoke IN FLIGHT (catalogue→checkout→grant→download→refund→revoke)
- [x] M11-05 POD comparison — DELIVERED (child, verified on disk)
- [x] M11-06 Multimedia blueprint — DELIVERED (child, verified on disk)
- [x] M11-07 Ministry distribution — DELIVERED (child, verified on disk)
- [~] M11-08 Phase 0 encryption assessment COMPLETE (`m11-08-phase0-encryption-assessment.md`); verification suite: pending final tsc/eslint/production-build/responsive/a11y/regression + rollback plan
- [ ] M11-09 Consolidated readiness report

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
