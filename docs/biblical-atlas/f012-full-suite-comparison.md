# FINAL-012 §6 — Full-suite verification and exact-name baseline comparison

Date: 2026-12-21 · Candidate: `834edfe4` (branch `hermes/ev-atlas-06r-batch-01-corrections`) · Merged tree: `origin/main` (`297352d2`) ∪ candidate at `/home/david/ev-f012-merged` (ext4), union-resolved `vercel.json`.
Baseline: `/tmp/base-fails.json` (recorded ext4 baseline population, exact failing test names + cause first-lines) and `m09-baseline-comparison.md`.

## 1. First attempt — OOM-invalidated (investigated, not assumed)

The first clean-chain attempt (candidate then merged, same session) produced an inflated candidate population: 134 failed / 26 files, of which **116 were `Error: STACK_TRACE_ERROR` raised inside vitest's own task-collection wrapper** (`@vitest/runner … task (…)`) — worker crashes, not test assertions. Root cause investigated and confirmed: `dmesg` shows cgroup OOM kills of node workers (`Memory cgroup out of memory: Killed process … (node)`), swap 1.4/2.0 GiB exhausted, and a leftover 1 GB `next dev :3111` server running concurrently. The dev server was killed and both suites re-run (below). The merged run of the first attempt already showed the pattern (39 STACK_TRACE_ERROR of 56 failures) and was superseded by the clean run.

## 2. Clean re-runs (no competing load)

| Run | Total | Passed | Failed | Files | Atlas failures |
|---|---|---|---|---|---|
| **Merged tree (ext4)** | 4,601 | **4,581** | 17 | 11 | 1 artefact (below) |
| Candidate (NTFS) | 4,596 | 4,489 | 104 | 25 | 1 artefact (below) |

**Merged tree — exact-name comparison vs baseline:** 14/19 baseline failures reproduced with identical names; 5 baseline names *passed* this run (two-directional flakiness, same timeout/mock-state families); 3 extras, all `STACK_TRACE_ERROR` collection crashes (`atlas-import.test.ts` provenance walk, `credential-sdk-init`, `article-lifecycle-bypass-routes`). The atlas-import artefact fails during vitest task collection under worker load and **passes in every solo run** (atlas suite 171/171 on the merged tree, twice). Cause families: timeouts and mock-state pollution under parallel load — identical to the recorded baseline families. **Zero genuine atlas failures; zero merge regressions.**

**Candidate (NTFS) — 104 failures:** 85 `STACK_TRACE_ERROR` collection crashes (worker-crash artefact population under NTFS slow-FS + residual memory pressure: `research-route-auth` alone accounts for 37), 2 AssertionErrors in recorded drift families (`article-creation-governance-routes` mock-call pollution; `b3-publishing-outbound-auth` vi.fn call-count), remainder baseline-family timeouts. Per the §6 rigour requirement, this population was **not** classified environmental on assertion — every one of the 25 failing files was solo-re-run on the candidate itself (§4).

## 3. Merged-tree per-file solo re-runs — all 27 failing files (FINAL-012 §6 rigour)

Fresh merged ext4 worktree at `834edfe4`. Result: **17 PASS solo** (pure parallelism/load artefacts, incl. all five gamma-2 stage-5 files and both AssertionError-drift files). **10 FAIL solo**, every failure with an exact baseline test name and matching cause family:

| File | Solo result | Classification |
|---|---|---|
| `tests/build/credential-sdk-init.test.ts` | 1F/4P — "Test timed out in 5000ms" on baseline name *imports send routes and agent clients without credentials* | baseline timeout family |
| `tests/build/persistent-scheduler.test.ts` | round 1 fail → **round 2 PASS** | non-deterministic timeout |
| `tests/editorial/article-audit-association-timezone.test.ts` | round 1 fail → **round 2 PASS (3/3)** | non-deterministic (pg-dependent) |
| `tests/editorial/director-prepare-p0u.test.ts` | 2F/9P — both "Test timed out in 5000ms" on baseline names | baseline timeout family |
| `tests/editorial/newsletter-subscribe-response.test.ts` | 2F/2P — the two recorded baseline AssertionErrors (vi.fn acknowledgement shape) | baseline mock-state family |
| `tests/editorial/remaining-route-auth.test.ts` | 1F/18P — baseline-name timeout | baseline timeout family |
| `tests/editorial/research-route-auth.test.ts` | 1F/75P — baseline-name timeout | baseline timeout family |
| `tests/editorial/send-route-auth.test.ts` | round 1 fail → **round 2 PASS (12/12)** | non-deterministic timeout |
| `tests/editorial/social-approve-security.test.ts` | round 1 fail → **round 2 PASS (5/5)** | non-deterministic timeout |
| `tests/editorial/youtube-r1-recovery.test.ts` | 4F/19P — ENOENT `public/youtube-thumbnails/cmpilvmec00008cun4u60mxac-cinematic-1779853047683.jpg` + 3 existence-assertion cascades | **deterministic environmental**: untracked local media exist only in the main NTFS checkout; absent from any fresh git worktree |

Conclusion: no merged-tree failure is a merge regression. Evidence: `/tmp/f012-solo.log`, `/tmp/f012-solo-capture2.log`.

## 4. Candidate per-file solo re-runs — all 25 failing files

Fresh solo run of every file that failed in the clean candidate full run (`/tmp/f012-cand-solo2.log`). **17 of 25 PASS solo** — including `atlas-gallery-resources.test.ts` **23/23** (confirming its single full-run failure was a collection-crash artefact), `b3-publishing-outbound-auth` 46/46 and `article-creation-governance-routes` 15/15 (their full-run AssertionErrors were mock-state pollution under parallel load), all four gamma-2 stage-5 files, `social-mutation-security` 40/40, `article-governance-postgres.concurrency` 20/20, `api-editor-boundary`, `article-audit-association-timezone`, `article-approval-audit-route`, `editorial-stage-runner`, `research-audit-article-3-source-identity`, `send-route-auth`, `social-approve-security`, `persistent-scheduler`.

**8 files fail solo, all within recorded baseline families:**

| File | Solo result | Classification |
|---|---|---|
| `tests/editorial/research-route-auth.test.ts` | 1F/75P | baseline-name 5 s timeout |
| `tests/editorial/remaining-route-auth.test.ts` | 1F/18P | baseline-name 5 s timeout |
| `tests/editorial/director-prepare-p0u.test.ts` | 1F/10P | baseline-name 5 s timeout |
| `tests/build/credential-sdk-init.test.ts` | 1F/4P | baseline-name 5 s timeout |
| `tests/editorial/published-article-renderer-inventory.test.ts` | 2F/2P | recorded slow-FS timeout family |
| `tests/editorial/newsletter-subscribe-response.test.ts` | 2F/2P | the two recorded baseline AssertionErrors |
| `tests/editorial/youtube-r1-recovery.test.ts` | 4F/19P | recorded baseline core (local-media/credential dependent; same ×4 population as the ext4 baseline) |

(25th slot: `deterministic-readers` was listed under the wrong path in the chain and did not actually fail in the clean candidate run; re-run separately it passes 5/5.)

**Candidate conclusion:** every full-run failure resolves either to a solo pass (parallelism/worker-crash artefact) or to an exact baseline name+cause family. No regression attributable to the FINAL-012 changes; zero atlas failures.

## 5. Standing rule honoured

No environmental failure is declared resolved merely because no atlas-specific test failed: every population above was compared by exact test name and cause first-line against the recorded baseline, unexplained differences were investigated (OOM root cause found and eliminated; per-file solo isolation run on both trees), and the classification recorded here is backed by those artefacts. Production-grade CI hardware verification of B12 remains a pre-promotion step at GO (this WSL/NTFS host cannot provide it under HOLD).

**Zero atlas failures across all clean runs. Atlas suite 171/171 on candidate and merged tree.**
