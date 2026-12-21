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

## Storage brief (refreshed 2026-12-21 post-FINAL-005; replaces the 56.5 MiB figure)

| Path | Size |
|---|---|
| `content/biblical-atlas/resources/` (books, workbook, posters, decks, zips) | ≈25 MiB |
| `content/biblical-atlas/artwork/` (12 current plates incl. R8 master 3.3 MiB + preserved superseded editions v2/v3 + 18 thumbnails) | ≈37 MiB |
| `docs/biblical-atlas/resource-candidates/` (draft v0, R8 artwork embedded ×4 documents) | ≈15 MiB |
| `docs/biblical-atlas/regenerated-collection/v1/` (FINAL-002 §4 coordinated pass, 33 files + zip) | ≈67 MiB |
| **Atlas content total** | **≈144 MiB** |

Serving posture unchanged: resources served from repo/public surface per existing route governance; no storage provisioning performed or needed for the candidate. The regenerated collection is a distribution artefact set (zip included); if platform storage ceilings ever matter, the zip is rebuildable from the directory and the q88 JPEG embeds are regenerable from the inventory PNGs.

**Integration rehearsal refresh (2026-12-19, HEAD `8ebe0840`):** divergence ahead 665 / behind 12 (origin/main still `297352d2`); isolated rehearsal merge → still exactly one conflict (`vercel.json`, UU) — union recipe unchanged (`final-release-runbook.md`); aborted + branch deleted, tree clean. Anonymous probes re-verified: gallery 307 → /login, artwork route 404 (fail-closed).

**Integration rehearsal refresh (2026-12-21, FINAL-005 §9, final candidate HEAD `3a84fa91`):** divergence ahead 670 / behind 12; isolated rehearsal merge → still exactly one conflict (`vercel.json`, UU); union recipe unchanged; aborted + branch deleted, tree clean. Anonymous probes against the final candidate: hub 307 → /login, gallery 307 → /login, artwork v3 route 404 (fail-closed). Production build against the final candidate: see `release-candidate-report.md` addendum (FINAL-005 §9).

## Outstanding for integration day (human-authorised)

1. Merge `origin/main` into the release branch (or rebase per David's preference) applying the vercel.json union recipe above.
2. Re-run atlas suite + tsc + eslint + production build post-merge.
3. Only then: any deployment decision (§2.2 — production integration/deployment NOT authorised).
