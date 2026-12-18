# M07 — Integration & Storage Readiness (refreshed at `cbb589f`, 2026-12-18)

**Read-only analysis + isolated local rehearsal. No merge performed, nothing pushed, no production change. Integration itself remains a §2.2 human-authorisation gate.**

## Divergence vs origin/main (fetched 2026-12-18)

- Branch `hermes/ev-atlas-06r-batch-01-corrections` @ `cbb589f` — **ahead 658, behind 12** (merge-base `d564ce13`).
- The 12 missing commits are ops/monitoring work (EV-OPS-01 hourly monitor retargets, PoP Phase 2 multimedia guards, vercel-ignore-build script). None touch atlas content or app code paths.
- Their file delta: 8 files. Ours: 3,317 files.

## Predicted conflicts — confirmed by isolated rehearsal merge

Local branch `rehearsal/ev-atlas-m07-merge` (created, merged `--no-commit`, inspected, aborted, deleted):

- **Exactly one conflict: `vercel.json` (UU).** Everything else auto-merges.
- Their side adds `"ignoreCommand": "node scripts/vercel-ignore-build.mjs"` (+ trailing newline); our side adds the `publish-scheduled` */15 cron entry.
- **Sanctioned resolution recipe (manual union, never blind):** keep the `crons` array with BOTH entries (`run-pipeline` daily + `publish-scheduled` */15) AND add their `ignoreCommand` key. Resulting file must satisfy both intents; verify `scripts/vercel-ignore-build.mjs` exists post-merge (it arrives with their side) before accepting.
- No other file requires intervention; no `.gitattributes`/lockfile conflicts observed.

## Storage brief (refreshed; replaces stale 39 MiB single number)

| Surface | Size |
|---|---|
| `content/biblical-atlas/resources/` (books, workbook, posters, decks, zips) | 24.6 MiB |
| `content/biblical-atlas/artwork/` (11 plates) | 14.4 MiB |
| `docs/biblical-atlas/resource-candidates/` (draft v0) | 0.2 MiB |
| **Atlas content total** | **39.2 MiB** |

Serving posture unchanged: resources served from repo/public surface per existing route governance; no storage provisioning performed or needed for the candidate. Corrected editions (R1–R7) and R8/R9 artwork will add ≈ 1–2 MiB per plate at import time.

## Outstanding for integration day (human-authorised)

1. Merge `origin/main` into the release branch (or rebase per David's preference) applying the vercel.json union recipe above.
2. Re-run atlas suite + tsc + eslint + production build post-merge.
3. Only then: any deployment decision (§2.2 — production integration/deployment NOT authorised).
