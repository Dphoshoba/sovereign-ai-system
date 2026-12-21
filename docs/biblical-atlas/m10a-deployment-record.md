# M10-A Deployment Record — Protected Editor-Only Atlas Deployment

**Authorisation:** David George, FINAL-015 (2026-12-21): formal acceptance of A0–E evidence + explicit M10-A GO. Scope: protected editor-only deployment and operational verification. **NOT** public publication, commercial distribution, payments or M10-B. `publicationEligible:false` preserved throughout.

## 1. Integration rehearsal refresh (latest baselines, 2026-12-21)

- `git fetch origin` → origin/main at `297352d2` (unchanged since the FINAL-012 rehearsal); candidate ahead 685 / behind 12.
- Expected single conflict re-confirmed on the real merge: `UU vercel.json`, nothing else.

## 2. Integration merge (executed on the candidate branch)

- Merge commit: `3d35c953` — `origin/main` → `hermes/ev-atlas-06r-batch-01-corrections`.
- `vercel.json` resolved with the sanctioned union recipe: **both production crons preserved** (`/api/cron/run-pipeline` @ `0 0 * * *`, `/api/cron/publish-scheduled` @ `*/15 * * * *`) **+ approved `ignoreCommand`** (`node scripts/vercel-ignore-build.mjs`, helper present from origin/main). JSON validated post-resolution.
- Incoming main changes: docs/ops-monitor scripts + vercel.json only — no application-code overlap with atlas surfaces.

## 3. Gates on the merged tree (merge commit `3d35c953`, 2026-12-21)

- Atlas suite: **171/171 passed (8 files)**
- tsc: **0 errors** · eslint: **0 errors**
- Fresh production build (systemd-run scope, MemoryMax 6G): **BUILD_EXIT=0** — compiled successfully in 4.2 min, **685/685 static pages** generated (63 s)
- Anonymous fail-closed probes on merged-tree preview (:3111): hub 307 · chapter 307 · gallery 307 · artwork API 404 · regenerated API 404 · traversal 404 · site root/login unaffected (login 200)
- Authenticated editor navigation on merged-tree preview: hub renders ("From Creation to Eternity", protected-preview/HOLD banner, 21 atlas links); chapter 01 renders with artwork element; credentials re-entered via vault (never in chat)
- B12 production-grade CI: **PENDING PR push** — GitHub-hosted runners require push access (see §5). Local B12 evidence chain complete at `f012-full-suite-comparison.md`; merged-tree full-suite rerun is part of the CI gate once the PR exists.

## 4. Non-regression of existing platform

- Article platform, schedulers, publication services: merge adds no application-code changes to them (incoming = docs/ops scripts); `vercel.json` union preserves both crons + ignoreCommand; post-deploy smoke will re-verify crons registered and public routes unaffected.

## 5. PR + CI + deployment (FINAL-016: credentials supplied, executed)

- GitHub auth verified: `gh` logged in as **Dphoshoba** (scopes: repo, workflow, read:org, gist); remote `https://github.com/Dphoshoba/sovereign-ai-system.git`; branch clean, ahead 688 / behind 0 (fully current with origin/main via merge `3d35c953`).
- Merge brought in exactly the expected main-side files (ops-monitor scripts, `scripts/vercel-ignore-build.mjs`, `vercel.json`) — no application-code overlap, no unrelated changes beyond the reviewed phase-branch lineage.
- Branch pushed; **PR #27 opened: https://github.com/Dphoshoba/sovereign-ai-system/pull/27** (base `main`).
- Remote `vercel.json` verified on the pushed branch: both crons (`/api/cron/run-pipeline` @ `0 0 * * *`, `/api/cron/publish-scheduled` @ `*/15 * * * *`) + `ignoreCommand: node scripts/vercel-ignore-build.mjs`.
- CI: the three pre-existing workflows are branch/path-scoped (gamma / calendar / slack) and do NOT trigger on PRs to main → added `.github/workflows/m10a-release-ci.yml` (commit `ci: M10-A release CI…`): hard gates job (atlas suite 171/171 + tsc + eslint) and B12 full-suite job (JSON report artifact, triaged against `f012-full-suite-comparison.md` baseline families). Run id `50890847294`. Fresh production build on the merged tree was executed locally (BUILD_EXIT=0, 685/685) — CI does not re-run the 8 GB-heap build (runner memory envelope); recorded honestly.
- Next: David's PR approval (mandatory gate) → controlled merge → tag `v2.1` → Vercel deploy → post-deploy smoke (steps 7–11).

## 6. Rollback (unchanged, ready)

- Deploy level: Vercel instant rollback to previous production deployment (David, dashboard).
- Code level: `git revert -m 1 3d35c953` (or the PR merge commit) + redeploy; atlas content is additive.
- Data level: none — no migrations, no production data writes.
- Artwork level: originals never overwritten; rollback = re-point registry entry.
- Abort criteria (re-HOLD): any conflict beyond vercel.json at re-merge time; gates fail on merged tree; any anonymous probe returns 200 on an atlas route.

## 7. Deployment identifiers (FINAL-017 addendum — pinned BEFORE promotion)

- **Live production deployment (read-only inspection via Vercel CLI/API):** project `sovereign-ai-system` (team `davidoshoba-3659s-projects`), alias `https://sovereign-ai-system.vercel.app`
  - **Deployment ID: `dpl_63ZwFF9wRcbVLmFeNwJcgDxwQstd`** · status Ready · target production · created 2026-11-21T22:07:04+10:30
  - **Deployed Git SHA: `a6f6a948`** ("[ev-ops-monitor-only] ops: activate EV-OPS-02 cloud Production monitoring", committed 22:06:56+10:30 — 8 s before the deployment; alias `-git-main-` confirms main-branch source). Main-side commits after `a6f6a948` (11, through tip `297352d2`) never deployed: builds skipped by the project's `ignoreCommand` (ops/governance-only commits — EV-OPS-02 design).
- **Candidate containment:** `a6f6a948` is an ancestor of both `origin/main` (`297352d2`) and the PR head — the merge cannot lose production history. PR head is ahead 688 / behind 0 of origin/main.
- **Scope note (honest):** promoting PR #27 also deploys the 11 undeployed main-side commits (PoP Phase-2 guards, ops-monitor retargets, ignore-build helper) — all previously merged by David via PRs #23/#25, build-skipped since.
- **Cron compatibility (§5):** production vercel.json at `a6f6a948` carries only `run-pipeline` @ `0 0 * * *` + `ignoreCommand`; the candidate adds `publish-scheduled` @ `*/15 * * * *` exactly once — vercel.json is the sole cron source, so no duplicate execution. Both routes at the PR head are hardened to `authorizeCronRequest` (timing-safe Bearer, fail-closed when `CRON_SECRET` unset) versus the old unauthenticated GET at the production SHA.
- **Regression found and fixed pre-merge (§5/§9):** Vercel production env had **no `CRON_SECRET`** → after deploy, BOTH cron routes would 401 (existing daily pipeline would silently break). Remediated: strong random secret generated, added to Production scope via `vercel env add` (value never displayed, never in chat, local temp file destroyed; current live deployment unaffected until redeploy). Verified present via `vercel env ls`.
- **Deleted debug routes (§4):** exactly 4 (`app/api/debug/migrate-social-status`, `app/api/debug/social-status`, `app/api/research/encoding-normalizer-test`, `app/api/research/fact-verification-engine/test-semantic`). No application code imports them; the only references are three security test files that assert the routes stay removed/hardened — all three PASS on hosted CI. No active production dependency.
- **B12 hosted reconciliation (§6):** run `50891073008` → 4,590/4,601, 8 failed: newsletter ×2 + youtube-r1-recovery ×4 = exact documented baseline families; research-audit ×2 = shallow-clone artifact (git-diff vs historical SHA), root-cause fixed with `fetch-depth: 0` (not a test change, no suppression). Re-run `50893067027` → **4,592/4,601, 6 failed — research-audit resolved; residual = only the two baseline families** (newsletter AssertionErrors ×2; youtube ×4 incl. ENOENT on untracked `public/youtube-thumbnails/…` media absent from every fresh checkout). Zero atlas failures on any hosted run.
- **Rollback target (§7):** Vercel instant rollback → **`dpl_63ZwFF9wRcbVLmFeNwJcgDxwQstd`** (git `a6f6a948`). Code level: `git revert -m 1 <merge-commit>` on main + redeploy. Data level: none (no migrations). Post-rollback note: `CRON_SECRET` env can remain (old code ignores it).

## 8. Release execution (filled at deployment)

- Release tag: (PENDING) · New production deployment ID/URL: (PENDING) · Post-deploy smoke evidence: (PENDING)

Soli Deo Gloria.
