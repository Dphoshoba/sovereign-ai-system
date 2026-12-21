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

## 5. PR + CI + deployment (awaiting push credentials — BLOCKED, flagged to David)

- No GitHub push credentials exist in this environment (gh not authenticated; no stored PAT; local SSH key not registered). PR creation, GitHub-hosted CI (B12 production-grade re-run) and the Vercel deployment pipeline all require push access.
- Options for David (pick one): (a) add the existing public key `~/.ssh/id_ed25519.pub` to https://github.com/settings/keys, (b) run `gh auth login` in a WSL terminal, (c) configure a PAT via `git credential approve`. No token/password may be pasted into chat.
- After credentials: push branch → open PR (human approves/merges per runbook — agent never self-merges to main) → GitHub Actions B12 run → tag `v2.1` on the merged commit at promotion → Vercel deploy → post-deploy smoke (editor-gated atlas routes, public routes unaffected, crons registered, admin nav entry opens hub, anonymous 307/404).

## 6. Rollback (unchanged, ready)

- Deploy level: Vercel instant rollback to previous production deployment (David, dashboard).
- Code level: `git revert -m 1 3d35c953` (or the PR merge commit) + redeploy; atlas content is additive.
- Data level: none — no migrations, no production data writes.
- Artwork level: originals never overwritten; rollback = re-point registry entry.
- Abort criteria (re-HOLD): any conflict beyond vercel.json at re-merge time; gates fail on merged tree; any anonymous probe returns 200 on an atlas route.

## 7. Deployment identifiers (filled at deployment)

- Release tag: (PENDING) · Vercel deployment URL/ID: (PENDING) · PR number: (PENDING) · Post-deploy smoke evidence: (PENDING)

Soli Deo Gloria.
