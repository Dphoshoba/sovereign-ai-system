# Biblical Atlas — Release Blockers (EV-ATLAS-06)

Every RB item from `master-verification-register.md`, with the precise remaining action and responsible reviewer. **Phase 06 recommendation: HOLD** (§15) — production release cannot be recommended while any item below is open. Ordering is suggested sequence, not priority.

## Human-review blockers (David George — designated authorial reviewer, assignment pending explicit confirmation)

| # | Blocker | Precise remaining action | Gate |
|---|---|---|---|
| B1 | V2 theological decisions | Record approve/revise/reject + timestamp for each of the 14 mandatory areas (`theological-review-register.md`), incl. the epilogue passage chain and Rev-20 disagreement handling | V2-02/03 |
| B2 | V1 contextual relevance | Per-area confirmation that cited passages support the teaching points (rides with B1); human scripture-verification identity+timestamp per record | V1-12 |
| B3 | Artwork correction decisions | Confirm reviewer assignment; decide each of the 10 open corrections (accept caption-qualified proof / require corrected edition / reject plate); commission corrected artwork where required — captions do NOT correct images | V4-01/02 |
| B4 | Authenticated visual verification | Complete the manual walkthrough in `visual-verification-matrix.md` (17 surfaces × 3 viewports × light/dark + gallery/resource interactions + non-editor and editor access checks) with saved screenshots; agent cannot perform it (no credentials; browser automation unstable on this host) | V4-04, V6-02/03 |
| B5 | Workbook + PDF inspection | Exercise-by-exercise workbook review; text inspection of 13 PDFs (incl. third-party stock check) | V3-04/05/07, V1-04 |
| B6 | Editorial flag decisions | "The Kingdom" title variance (keep vs corrected edition); elided "9:15" normalisation; front-matter spacing (display-only today) | V3-02, V1-10 |
| B7 | Deferral approvals | Approve the explicit deferrals in `proposed-release-manifest.md` §5 (atlas-master-zip public deferral; provenance-only documents; scripture index) | §11 |

## Permission/legal blockers

| # | Blocker | Action | Gate |
|---|---|---|---|
| B8 | KJV UK print permission | Confirm Crown-copyright/letters-patent position with counsel/publisher for any UK print or commercial distribution (app draft use unaffected) | V1-11 |

## Release-engineering blockers (separate authorisation required)

| # | Blocker | Action | Gate |
|---|---|---|---|
| B9 | Divergent repository lineage | Authorise the integration strategy in `integration-readiness-report.md` (integration branch from `origin/main`, merge atlas branch, union-resolve the single `vercel.json` cron conflict, full gate rerun, preview deploy) — no merge/rebase/cherry-pick without approval | V7-03 |
| B10 | Production storage provisioning | Authorise Supabase private bucket + broker per `resource-delivery-architecture.md` (nothing provisioned today) | V7-04 |
| B11 | Missing epilogue deliverables | Supply actual files (manuscript, Rod & Dove cinematic illustration, poster, PPTX, documentary) — import only on real bytes + checksum; or approve release without them (manifest records `missing` honestly) | V3-08 |

## Environment/CI note (non-blocking for atlas, flagged for release hygiene)

| # | Item | Action |
|---|---|---|
| B12 | 11 pre-existing platform test failures (env: missing media fixtures, credential-dependent tests, slow-FS timeouts) | Identical on baseline — **not atlas regressions, not atlas release risks**; the two route-auth timeout tests should pass on production-grade CI hardware — verify on CI before promoting any release branch |

**HOLD stands until B1–B9 resolve** (B10/B11 gate the epilogue release scope only; B12 is CI hygiene). No blocker may be marked resolved without recorded evidence (identity + timestamp for human decisions; artifacts for visual evidence; authorisation reference for engineering steps).

---

**EV-ATLAS-06R status (2026-12-17):** every blocker now has a prepared, evidence-backed disposition — see `blocker-dispositions.md` (verbatim descriptions, owners, evidence requirements, dependencies) and the review packs in `review-pack/`. **None is resolved; HOLD stands** pending David George's recorded decisions.

**Batch 1 update (2026-12-17):** David George decided TR-01/TR-02 = **CORRECT AND RESUBMIT** and plate 02 = **corrected edition required** (`review-decisions.md`). Corrections implemented, packs regenerated (151/151 tests, tsc 0, eslint 0 — `review-pack/batch-1-reconciliation.md`). TR-01/TR-02 remain NOT APPROVED pending re-inspection; B1/B2 partially advanced (2 of 14 areas corrected, none closed); B3 advanced (plate 02 decision recorded; corrected artwork not yet supplied); B6 unchanged. **HOLD stands.**
