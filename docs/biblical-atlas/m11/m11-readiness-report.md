# M11 — EDUCATION, PUBLISHING AND DISTRIBUTION READINESS REPORT (DRAFT — assembling)

**Programme:** EV-ATLAS-M11 · **Branch:** `hermes/ev-atlas-m11` (isolated; production sealed at `9e00891f`/`v2.1`, untouched) · **Guard:** `publicationEligible:false` preserved throughout — pinned by tests.

## 1. Completed deliverables

| Milestone | Deliverable | Evidence |
|---|---|---|
| M11-01 | Baseline verified; Cambridge recorded SUBMITTED—AWAITING; branch + planning files; infra inventory | commit `ac0f0090`; monitor dispatch run SUCCESS + local 12/12; `verify_regen_collection.py` ALL OK |
| M11-02 | `/learn` public-experience tree (10 surfaces) behind dual launch gate, noindex, shared bodies extracted | atlas suite 187/187; anon 307 on 25/25 routes; editor smoke 10/10 (h1+banner+noindex) |
| M11-03 | Product catalogue — 9 families, MANIFEST-exact contents, AUD pricing PROPOSALS grounded in official POD costs | `m11-03-product-catalogue.md` |
| M11-04 | Storefront prototype: 5 Prisma models, signature-verified idempotent webhook, entitlement-gated delivery + audit, refund→revocation, editor-only pages, synthetic-only catalogue | tests 13/13 (incl. lifecycle integration on isolated postgres); dev-server transaction smoke (below) |
| M11-05 | POD comparison: KDP, IngramSpark, Lulu + Gelato, Blurb (+Thorpe-Bowker ISBN); 44 official sources w/ dates; 28 ⬜ NOT-PUBLISHED; 9 owner decisions | `m11-05-pod-comparison.md` |
| M11-06 | Documentary blueprint: 10 chapters 1:1, narration drafts w/ module+entry citations, storyboards, asset inventory, music plan, chapter videos, 18 short-forms, 13-episode podcast, Rod/Ark culmination; 30-item safeguard register machine-verified | `m11-06-multimedia-blueprint.md` |
| M11-07 | Ministry distribution: 6 audiences, 4 registry-grounded pathways, facilitator spec, T1–T4 licence PROPOSALS, partnership outlines, free-tier safeguard verbatim | `m11-07-ministry-distribution.md` |
| M11-08 | Phase 0 encryption assessment (read-only): 1 production writer, 0 decrypt callers, **0 rows in all three credential models** → exposure latent not actual; sequencing recommendation | `m11-08-phase0-encryption-assessment.md`; re-runnable `scripts/atlas/m11_phase0_encryption_inventory.ts` |

## 2. Protected preview links

Local preview (isolated worktree, dev server): `/learn` (landing) · `/learn/<chapter-slug>` ×10 · `/learn/timeline` · `/learn/genealogies` · `/learn/covenants` · `/learn/explore[/…]` · `/learn/gallery` · `/learn/search` · `/learn/pathways` · `/store` · `/store/product/<slug>` · `/store/library` · `/store/admin`.
**All draft surfaces protected + non-indexable:** anonymous → 307 `/login` (learn) / redirect (store); `robots: noindex,nofollow` on both layouts; store additionally isolated-DB + editor-only + synthetic-only.

## 3–11. (assembling — see section files)

- §3 Catalogue + pricing: `m11-03-product-catalogue.md` (proposals; CUP-gated)
- §4 Storefront architecture + evidence: `m11-04-storefront-architecture.md` + test/smoke results below
- §5 POD comparison: `m11-05-pod-comparison.md`
- §6 Multimedia blueprint: `m11-06-multimedia-blueprint.md`
- §7 Security assessment: `m11-08-phase0-encryption-assessment.md` (+ governance plan `docs/governance/encryption-key-remediation-plan.md`)
- §8 Cambridge outstanding: written permission pending; ⬜ fields in `cambridge-permission-request-DRAFT.md` §OUTSTANDING (prints/prices/estimates/contacts) + multi-user copying conditions question (M11-03 Family 9)
- §9 Costs/dependencies: POD spend items (ISBNs AUD 88+55, proofs, Gelato+ optional) — ALL require authorisation; no spend incurred
- §10 Launch acceptance criteria: roadmap Phase 0/1 gates unchanged + M11 additions (launch flag + per-surface flips + monitoring gates updated at flip)
- §11 Genuine owner decisions: consolidated from m11-05 §8 (9), m11-06 D1–D14, m11-07 (7), M11-03 pricing/licence approval, M11-08 sequencing

## Pending verification (this draft's honest gaps)

- [ ] Dev-server store transaction smoke (in flight)
- [ ] Full tsc + eslint incl. store tree; production build on the candidate
- [ ] Responsive/a11y captures (`visual-verification-matrix.md` — all ⬜ until captured)
- [ ] Platform regression: existing suites (full vitest failure-set comparison vs recorded baseline)
- [ ] Rollback plan for the M11 branch state (branch-only work: rollback = branch deletion/no-merge; production untouched — to be restated in final)
