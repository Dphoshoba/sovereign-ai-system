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

---

## FINAL-010 §7 re-verification against the actual final candidate (2026-12-21)

Re-verified at candidate `74c1acdf`+ (this commit). No blocker marked resolved without evidence:

| # | State at FINAL-010 | Evidence |
|---|---|---|
| B1 | **RESOLVED** — 12 area decisions recorded with identity + timestamp (C.1–C.12, David George 2026-12-20, FINAL-005 §1); TR-13/14 dispositions implemented + regression-pinned (FINAL-002 §1) | `review-decisions.md`, `atlas-theology.test.ts` pins |
| B2 | **RESOLVED** — Scripture verification recorded with identity + timestamp: machine V1 audit (0 invalid refs / 3,778 mentions) + authorial confirmation C.1–C.12 | registry review blocks; `scripture-verification-register.md` |
| B3 | **RESOLVED (FINAL-012)** — all ten register entries closed with recorded authorial decisions; plates 01/04/09/10 accepted/verified on full-resolution inspection, plate 08 corrected edition intaken + verified (entry 7), front-matter v2 (Rapture) intaken; **all ten chapters artwork-verified; blocked list empty**; publication authorisation remains withheld separately (HOLD) | sheet + register + typed corrections + pins |
| B4 | **IN PROGRESS** — author authenticated + hub screenshots; agent evidence: probes, at-rest checksums, nav/epilogue pins; remaining in-session items (responsive matrix, accessibility pass, non-editor denial, live download hashes, sign-off) require David's private credentials | `m06-authenticated-walkthrough.md` evidence log |
| B5 | **RESOLVED (conditional)** — workbook + PDFs accepted within J conditional acceptance (checksum-verified, regeneration verified); condition closes with B4 | J decision (FINAL-006 §3) |
| B6 | **RESOLVED** — ch08 canonical title retained (recorded); 9:15 preserved as written (validator accepts elided form); spacing display-only (app renders canonical title) | `import-reconciliation.md` items 1/5/6 |
| B7 | **RESOLVED** — scripture-index deferral moot (regenerated 225-ref index now registered for protected delivery); atlas-master-zip + provenance-only deferrals consistent with protected posture | FINAL-010 §3 delivery registration |
| B8 | **OPEN (external)** — CUP application **COMPLETE-FINAL** (worldwide incl. UK, POD, prices TBD-at-launch, estimates undetermined per-order, measurement-honesty paragraph); awaits only David's business contacts + submission authorisation, then CUP's written response | `cambridge-permission-request-DRAFT.md` |
| B9 | **OPEN (authorisation at GO)** — rehearsal re-run at final candidate: ahead 670/behind 12, one `vercel.json` conflict, union recipe ready; merge executes only at GO | runbook + rehearsal logs |
| B10 | **OPEN (authorisation at GO)** — candidate delivery serves from repo under editor gate; production bucket/broker decision at GO | runbook precondition |
| B11 | **RESOLVED (documentary deferred)** — manuscript/poster/PPTX supplied via reconciled regenerated editions (protected delivery); illustration = approved R8; documentary remains honestly `missing` (future deliverable) | FINAL-010 §3; registry |
| B12 | **RE-RUN AT FINAL CANDIDATE + MERGED TREE (2026-12-21)** — (a) candidate `50ffe6ca` NTFS solo: 4,578 passed / 20 failed (13 files); (b) **merged tree** (origin/main ∪ branch, ext4 worktree, union-resolved `vercel.json`, merge `f4cf7e45`): atlas suite **171/171**; full suite 51 failed (27 files) — exact-name comparison vs the ext4 baseline: **all 19 baseline failures reproduce with identical names and cause-first-lines; BASE-ONLY 0**; the 32 extras are `STACK_TRACE_ERROR`/timing populations in gamma-2 + editorial-governance families — investigated, **not merge regressions**: incoming main commits touch only docs/ops scripts/vercel.json (no application code the suites exercise). **FINAL-012 §6 rigour (superseding the earlier three-file spot check):** per-file solo re-runs of **all 27** failing files on a fresh merged ext4 worktree at `834edfe4` — **17 PASS solo** (parallelism/load artefacts, incl. all five gamma-2 stage-5 files and both AssertionError-drift files); **10 FAIL solo** with exact baseline test names and matching cause families: 5000 ms timeouts (credential-sdk-init, director-prepare-p0u ×2, remaining-route-auth, research-route-auth), the two recorded newsletter-subscribe-response AssertionErrors, youtube-r1-recovery ×4 (ENOENT on untracked `public/youtube-thumbnails/*.jpg` local media absent from any fresh git worktree — deterministic environmental), and 4 files (persistent-scheduler, article-audit-association-timezone, send-route-auth, social-approve-security) that failed round 1 but **passed** round-2 solo (non-deterministic timeout flakiness). Classification matches the recorded symmetric-drift environmental-artifact finding (`m09-baseline-comparison.md`) amplified under full-suite worker load. **Zero atlas failures in any run.** Production build at candidate: BUILD_EXIT=0 (685/685). Full evidence chain in `f012-full-suite-comparison.md`: clean re-runs after OOM root-cause elimination — merged tree 4,581/4,601 passed (17 failed, all baseline families or collection-crash artefacts) and candidate 25-file solo isolation (17 solo-pass; 8 fail solo within recorded baseline families; atlas-gallery-resources 23/23 solo). Production-grade CI-hardware verification remains a pre-promotion step at GO | `/tmp/f012-*-full2.json`, `/tmp/f012-solo*.log`, `/tmp/f012-cand-solo2.log`, `f012-full-suite-comparison.md` |

**Status (M10-A executed and SEALED 2026-12-21/22 — EV-ATLAS-FINAL-018 + Release Closure; seal in `m10a-deployment-record.md` §9 on the phase branch):** B4 walkthrough A0–E completed (signed acceptance); B9/B10 executed (PR #27 merged `9e00891f`, tag `v2.1`, production `dpl_Cv9h1GcNR75EKZ8jAQoWyX5g262w` on `www.echoesandvisions.com`, hourly EV-OPS-01 monitoring includes Atlas fail-closed gates); B12 verified on hosted CI (4,592/4,601). Artwork blockers all closed (FINAL-012; B3 RESOLVED). **Remaining HOLD:** CUP written permission — application **SUBMITTED and acknowledged; AWAITING WRITTEN PERMISSION** (recorded 2026-12-22, EV-ATLAS-M11) — gates M10-B / paid UK distribution; plus the separate M10-B/public-launch authorisation. Release boundary: **M10-A** protected editor-only deployment **DONE**; **M10-B** public educational launch + premium entitlements (roadmap prepared, not executed; M11 prepares readiness only).
