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

## Storage brief (refreshed 2026-12-19 post-R8/FINAL-002; replaces stale 39 MiB single number)

| Path | Size |
|---|---|
| `content/biblical-atlas/resources/` (books, workbook, posters, decks, zips) | 24.6 MiB |
| `content/biblical-atlas/artwork/` (12 plates incl. R8 master 3.3 MiB + 12 thumbnails) | 17.7 MiB |
| `docs/biblical-atlas/resource-candidates/` (draft v0, R8 artwork embedded ×4 documents) | 14.2 MiB |
| **Atlas content total** | **56.5 MiB** |

Serving posture unchanged: resources served from repo/public surface per existing route governance; no storage provisioning performed or needed for the candidate. Corrected editions (R1–R7) and R9 artwork will add ≈ 1–3.5 MiB per plate at import time; the §4 coordinated regeneration will add the regenerated master collection (estimate: comparable to the current resources dir, ≈ 25 MiB, if the 10-family set is regenerated as new versioned files alongside originals — originals are never overwritten).

**Integration rehearsal refresh (2026-12-19, HEAD `8ebe0840`):** divergence ahead 665 / behind 12 (origin/main still `297352d2`); isolated rehearsal merge → still exactly one conflict (`vercel.json`, UU) — union recipe unchanged (`final-release-runbook.md`); aborted + branch deleted, tree clean. Anonymous probes re-verified: gallery 307 → /login, artwork route 404 (fail-closed).

## Outstanding for integration day (human-authorised)

1. Merge `origin/main` into the release branch (or rebase per David's preference) applying the vercel.json union recipe above.
2. Re-run atlas suite + tsc + eslint + production build post-merge.
3. Only then: any deployment decision (§2.2 — production integration/deployment NOT authorised).
