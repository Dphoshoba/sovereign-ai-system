# M09 §3 — Independent Baseline Reproduction & Exact Failure Comparison

**Resolves the historical baseline evidence gap** (previously: "match by count + category only; no per-file baseline list recorded").

## Method (equal conditions, both sides)

- **Baseline:** `8b12d466` — 06R HEAD, the commit where the B12 failure population was originally recorded. *Baseline-selection correction:* the merge-base with origin/main (`d564ce13`) was first attempted and **rejected** — it predates the entire `tests/` tree (vitest collected 0 suites; empty JSON report). The platform lineage rides this branch (ahead 661), so the recorded-failure commit is the appropriate comparison point.
- **Candidate:** `94e0c6a2` (`v2.1-ev-atlas-rc1`).
- **Conditions:** both checked out as native-ext4 worktrees (`/home/david/ev-base-06r`, `/home/david/ev-rc-94e0`), symlinked node_modules (vitest-tolerated), same `.env*`, same machine, full `npx vitest run --reporter=json`, run solo (no concurrent heavy jobs). NTFS runs are excluded from comparison — they distort the population (the NTFS RC run showed 17-in-11-files with different member files than the ext4 RC run).

## Results

| Run | Failed tests | Failed files |
|---|---|---|
| Baseline `8b12d466` (ext4) | **19** | 14 |
| RC `94e0c6a2` (ext4) | **17** | 10 |

- **SHARED — 12 failures, exact test-name AND cause-first-line identical** (credential-sdk-init ×2, build-prerender-containment, director-prepare-p0u, newsletter-subscribe-response ×2, remaining-route-auth, research-route-auth, youtube-r1-recovery ×4). This is the stable pre-existing core of B12.
- **RC-ONLY — 5 failures** (regression candidates): credential-sdk-init 3rd test (`STACK_TRACE_ERROR`), article-approval-audit-route (`STACK_TRACE_ERROR`), article-audit-association-timezone (`STACK_TRACE_ERROR`), research-source-acquisition ×2 (PDF-parse-timeout assertion + `STACK_TRACE_ERROR`).
- **BASELINE-ONLY — 7 failures** (same families: persistent-scheduler, ai-article-initial-lifecycle, api-editor-boundary, send-route-auth, social-approve/mutation/twitter-publish-security — all `STACK_TRACE_ERROR`). Symmetric drift in BOTH directions between runs of the same family = nondeterministic environment artifacts, not code-caused.

## Attribution evidence (why RC-only failures are not regressions)

1. **Zero diff intersection:** `git diff --name-only 8b12d466..94e0c6a2` touches only `*/biblical-atlas/*` content/components/pages/tests, atlas artwork, `docs/`, `scripts/atlas/`, and `next.config.ts` (the turbopack-root pin — read by Next builds, not by vitest). No file imported by article-approval, article-audit, research-source-acquisition or credential-sdk code paths was modified.
2. **Direct flake demonstration:** the three RC-only failing files were re-run in isolation, **in both worktrees**: `22/22 passed` on baseline AND on RC (exit 0 both). The full-suite failures do not reproduce without whole-suite contention.
3. **Cause families:** every RC-only failure is either `STACK_TRACE_ERROR` (the credential/env family that dominates the shared core) or a PDF parse-timeout assertion (timing family) — the same two families that flip run-to-run in both directions.

## Verdict

**No test regression is attributable to the release candidate.** The pre-existing failure population (B12) is confirmed by exact name+cause for its stable core (12 tests); its flaky periphery (5–7 tests per run across both sides) consists of credential/environment and timing artifacts of full-suite contention on this box. B12's disposition stands, with the honest refinement that **population membership fluctuates run-to-run** — count+category matching was therefore an unreliable method, now replaced by this exact-name evidence. Final promotion still requires B12 re-verification on production-grade CI (release-blockers.md).

## Reproduce

```bash
git worktree add /home/david/ev-base-06r 8b12d466   # + ln -s node_modules + cp .env*
git worktree add /home/david/ev-rc-94e0 94e0c6a2
cd /home/david/ev-base-06r && npx vitest run --reporter=json --outputFile=/tmp/suite-base06r.json
cd /home/david/ev-rc-94e0  && npx vitest run --reporter=json --outputFile=/tmp/suite-rc.json
python scripts/atlas/extract_vitest_failures.py /tmp/suite-base06r.json "ev-base-06r/" /tmp/base-fails.json
python scripts/atlas/extract_vitest_failures.py /tmp/suite-rc.json      "ev-rc-94e0/"  /tmp/rc-fails.json
python scripts/atlas/compare_failure_sets.py /tmp/base-fails.json /tmp/rc-fails.json
```

Raw artifacts: `/tmp/suite-base06r.json`, `/tmp/suite-rc.json`, `/tmp/base-fails.json`, `/tmp/rc-fails.json`, `/tmp/comparison.txt`, `/tmp/rerun-base3.log`, `/tmp/rerun-rc3.log` (2026-12-19).

## Atlas suite (candidate side)

`tests/biblical-atlas/`: **153/153 passed** in the RC ext4 run; **143/143 passed** in the baseline ext4 run (the +10 are tests added during FINAL-001: M02 regression pins and the R8 render test). Zero atlas failures on either side.
