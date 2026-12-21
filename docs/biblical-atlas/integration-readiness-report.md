# Biblical Atlas — Integration Readiness Report (EV-ATLAS-06 §10, V7)

**Method:** read-only git analysis (fetch + merge-base + merge-tree dry-run). No merge, rebase or cherry-pick performed. Date: 2026-12-17.

## Lineage facts

| Item | Value |
|---|---|
| Current `origin/main` | `297352d2` ("ops: retarget hourly monitor to BA L2 LIVE pin") |
| Atlas branch (Phase 06) | `4e64d46f` on `hermes/ev-atlas-06-comprehensive-verification` (from Phase-05 acceptance `8b9fbc9d`) |
| Production deployment lineage | BA L2 `19ff97b7` — verified **ancestor of the atlas HEAD** (`git merge-base --is-ancestor`) |
| Merge base (main ↔ atlas) | `d564ce13` |
| Commits main-side since base | **12** — all ops/PoP: EV-OPS monitor workflows, PoP lavfi guards + cinematic scripts, `scripts/vercel-ignore-build.mjs`, `vercel.json` cron edit, EV-LAVFI governance doc (8 files, +2,150) |
| Commits atlas-side since base | **643** — the BA L2 editorial lineage + atlas Phases 01–06 |

## Potential conflicts (merge-tree dry-run)

`git merge-tree --write-tree origin/main HEAD` → **exactly one conflict: `vercel.json`** (crons array — main-side monitor entries vs atlas-side `publish-scheduled` entry). Resolution is a trivial union of both cron objects. No other file overlaps: the main-side diff touches only ops/PoP/CI files; the atlas-side touches `app/biblical-atlas/**`, `content/biblical-atlas/**`, `lib/biblical-atlas/**`, atlas docs/tests and the two atlas API routes.

## Biblical-authority dependencies

`docs/governance/EV-BIBLE-AUTHORITY-001.md` and all `lib/biblical-atlas/*` exist **only on the atlas/BA L2 lineage** — `origin/main` has neither. Any integration must carry the governance doc and the atlas guard stack forward intact; the atlas publication guards extend (never relax) EV-BIBLE-AUTHORITY-001 L2 human-authority requirements.

## Existing platform changes on main

The 12 main-side commits are operationally significant (production monitor retargeting to the "BA L2 LIVE pin", Vercel build-skip logic) but disjoint from atlas surfaces. Note the monitor already pins BA L2 as LIVE — consistent with `19ff97b7` being the deployment lineage.

## Proposed integration strategy (for separate authorisation — NOT executed)

1. Create a dedicated `integration/ev-atlas-release` branch **from `origin/main`** (never merge into main directly).
2. Merge the accepted atlas branch into it; expect the single `vercel.json` conflict → resolve as the union of cron entries; keep `scripts/vercel-ignore-build.mjs` from main.
3. Run the full gate on the integration branch: atlas suite, full-repo type-check (clean protocol), scoped eslint, production build, anonymous probe battery.
4. Deploy to a **preview** environment first; run the authenticated visual matrix there; only then request production promotion authorisation.
5. Do NOT rebase the 643-commit lineage (rewrites deployed history); merge preserves both lineages auditable.

## Rollback strategy

- Integration branch is disposable: failure at any gate → delete branch, main and production untouched (prod stays pinned at BA L2 `19ff97b7`).
- Post-deploy rollback: Vercel instant rollback to the previous deployment; the `vercel-ignore-build` logic and monitor pin remain from main-side, so ops behaviour is unchanged by rollback.
- Data safety: the atlas adds no schema, no DB writes, no external state — rollback has no data dimension.

## Production storage proposal (protected + approved resources)

Reaffirms `resource-delivery-architecture.md` (Phase 05): private Supabase Storage bucket `atlas-resources` + the existing route as auth broker (proxy-stream small files; ≤60 s signed URLs for >5 MB and future video); checksum audit against the generated facts on upload and on schedule. **Packaging exposure check (V5/V6):** the Phase-06 production build output was inspected for draft binaries — see acceptance report §11 (`.next` contains no `content/biblical-atlas/resources` or artwork bytes; drafts ship only via the git-tracked content directory read at runtime by the guarded routes, never as static assets). Nothing provisioned this phase.

---

## EV-ATLAS-06R §10 refresh (2026-12-17, read-only)

Values re-fetched before any future integration authorisation:

| Item | Phase-06 value | 06R refresh |
|---|---|---|
| `origin/main` | `297352d2` | `297352d2` — **unchanged** |
| Atlas branch HEAD | `4e64d46f` (06 branch tip) | `c4169f9d` (06 acceptance SHA; 06R branch continues from it) |
| Merge base | `d564ce13` | `d564ce13` — unchanged |
| Production SHA | `19ff97b7` (BA L2, ancestor) | unchanged |
| Predicted conflict | `vercel.json` | `vercel.json` — unchanged (merge-tree re-run at `c4169f9d`) |

### Complete deployment configuration & cron inspection (not a blind union)

- **main-side `vercel.json`:** cron `/api/cron/run-pipeline` daily `0 0 * * *` + `ignoreCommand: node scripts/vercel-ignore-build.mjs`.
- **atlas-side `vercel.json`:** crons `/api/cron/run-pipeline` daily + `/api/cron/publish-scheduled` `*/15 * * * *` (the BA L2 **article-publishing schedule**); no `ignoreCommand`.
- **Correct integration resolution (proposed, not executed):** keep **both cron entries** (run-pipeline appears identically on both sides — one copy) **and keep main's `ignoreCommand`**. Rationale: `publish-scheduled` is the existing article-publishing schedule (protected per §10); `run-pipeline` is the existing ops schedule (protected); `vercel-ignore-build.mjs` is allowlist-based — it skips builds **only** when every changed file matches ops/monitoring prefixes/exacts (`ev-ops-*` workflows, `ops/ev-ops-*`, `docs/governance/`, `vercel.json`, …), so atlas or application commits always build. It cannot suppress an atlas release build.
- **Workflows:** main carries 4 (incl. `ev-ops-01-production-monitor.yml` retargeted to the BA L2 LIVE pin); the atlas worktree carries 3 (no `ev-ops-*`). No workflow file conflicts (main-only additions ride along untouched).
- **Caveat for integration time:** verify `vercel-ignore-build.mjs` behaviour on the merge commit itself (changed-file set vs the allowlist) before relying on it; a merge touching app files will not be skipped, but confirm empirically on the preview deploy.

**Still no merge, rebase or cherry-pick performed (B9).**
