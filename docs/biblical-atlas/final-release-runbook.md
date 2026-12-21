# Final Release & Rollback Plan — M10 (PREPARED against verified candidate, NOT AUTHORISED)

**Release boundary split (FINAL-011 §7, David George 2026-12-21):**

- **M10-A — protected editor-only Atlas deployment and operational verification.** Merge recipe + gates on merged tree + B12 CI verification + tag + Vercel deploy; atlas surfaces remain editor-gated (307/404 fail-closed for anonymous), article platform, schedulers, production data and rollback controls untouched; post-deploy smoke = editor-gated atlas routes + public routes unaffected + crons registered. **No public exposure, no storefront.**
- **M10-B — authorised public educational launch and premium publication delivery.** Requires: CUP written permission (Condition A), publication authorisation, and implementation of access + payment entitlements (storefront/paywall) — **NOT implemented today; editor-controlled protected delivery must not be described as a premium storefront.** Scope: public exposure of the confirmed free tier (online teaching chapters, timelines, genealogies, covenants, explorers, gallery, Scripture index, online epilogue, selected introductory resources); premium entitlements for complete manuscript/workbook, poster collections, complete presentations, epilogue companions, consolidated bundles, printed (POD) editions; publication-ready editions with correct acknowledgement wording (CUP notice matrix), version information and no obsolete pending-review status text; refreshed checksums/manifests/collection archives/delivery allowlists/quotation measurements after the commissioned plate 01/08 corrected editions are intaken.
- Both plans preserve the existing article platform, schedulers, production data and rollback controls below.

**Status:** production HOLD. Every step below executes ONLY after David George's explicit M10 GO decision. Nothing here is self-authorising.
**Verified candidate:** branch `hermes/ev-atlas-06r-batch-01-corrections` @ `af870b66` (FINAL-006 close-out). Verification at this candidate (2026-12-21): production build **BUILD_EXIT=0** (685/685 static pages, systemd-scope recipe) · atlas suite **166/166** · tsc 0 · eslint 0 · integration rehearsal ahead 670 / behind 12 with exactly one `vercel.json` conflict · anonymous probes fail-closed (hub 307, gallery 307, artwork v3 404) · regenerated collection 33/33 checksums verified · artwork inventory 18/18 + registered resources 6/6 checksum-verified (R8 unchanged). Evidence: `release-candidate-report.md` addendum, `m07-integration-storage-readiness.md`, `review-decisions.md` (FINAL-005/006).

## Preconditions (all must be true at GO time)

1. ~~M09 acceptance package decisions signed~~ **DONE (FINAL-005/006):** B.2/B.3 confirmed; C.1–C.12 confirmed (7:22 wording corrected + pinned); D ratified; E.2/E.4 approved; E.5 accepted; E.9 plates 02/05/07 accepted, plate 06 v3 final; G Option A adopted.
2. ~~Coordinated regeneration complete~~ **DONE:** 33-file collection + 113-slide reconciled master presentation, checksums verified; **J = CONDITIONALLY ACCEPTED (FINAL-006 §3)** — condition closes with preconditions 3+4.
3. Cambridge UP position resolved: **hybrid publishing model authorised (FINAL-008)** — paid premium publications make written permission mandatory regardless of quantity. Consolidated worldwide application covering commercial + non-commercial uses and all formats is COMPLETE-DRAFT, **NOT sent** — outstanding: David's one final confirmation (free/paid allocation, print runs, prices, distribution estimates, business contact details) + explicit submission authorisation; no paid UK distribution before CUP's written approval.
4. M06 authenticated walkthrough signed off against the final tree (preview live at `:3111` on the verified candidate; David enters credentials privately; matrix incl. accessibility B2 + download-integrity D).
5. Blockers B1–B12 dispositions current in `release-blockers.md`; B12 re-verified on production-grade CI (the 17 known failures are environmental on this box — exact-name comparison evidence: `m09-baseline-comparison.md`).

## Integration (authorised step — exact recipe)

```bash
# WSL, in the phase worktree; dev server stopped first
git fetch origin
git checkout hermes/ev-atlas-06r-batch-01-corrections
git merge origin/main            # behind 12 (ops-monitor commits), ahead 661+
# EXPECT exactly one conflict: UU vercel.json  (re-rehearsed at M09: confirmed)
```

**Sanctioned `vercel.json` union** (verified against `origin/main@297352d2`):

```json
{
  "crons": [
    { "path": "/api/cron/run-pipeline", "schedule": "0 0 * * *" },
    { "path": "/api/cron/publish-scheduled", "schedule": "*/15 * * * *" }
  ],
  "ignoreCommand": "node scripts/vercel-ignore-build.mjs"
}
```

- `scripts/vercel-ignore-build.mjs` arrives with their side (confirmed present on origin/main — EV-OPS-02 helper).
- Do NOT touch production databases, scheduled tasks beyond this file, social connectors or publishing workflows.
- After merge: full gates re-run (atlas suite, tsc, eslint, production build via the systemd-run cgroup escape, anonymous probes) BEFORE any push.

## Release

1. Push branch + PR (human opens/approves the PR; agent never self-merges to main).
2. Tag on the merged commit (pattern: `v2.1-ev-atlas-rc<N+1>` → final `v2.1`), pushed only at GO.
3. Vercel deploy proceeds via the normal pipeline (ignoreCommand intact — docs-only pushes still skip builds).
4. Post-deploy smoke: atlas routes editor-gated (anonymous 307/404), public routes unaffected, crons registered (Vercel dashboard — David), **navigation integration: admin nav shows "Biblical Atlas — From Creation to Eternity" and it opens the atlas hub for editors (FINAL-007 criterion)**.

## Rollback

- **Deploy level:** Vercel → instant rollback to the previous production deployment (David, dashboard).
- **Code level:** `git revert -m 1 <merge-commit>` on main + redeploy; atlas content is additive — reverting removes atlas surfaces without touching other features.
- **Data level:** none — this release runs no migrations and writes no production data (static content + editor-gated routes). If any future step needs a migration, it gets its own plan before GO.
- **Artwork level:** originals never overwritten; any corrected edition is a new file — rollback = re-point the registry entry (single content module).

## Abort criteria (stop and re-HOLD)

- Merge produces any conflict beyond `vercel.json`.
- Gates fail on the merged tree.
- Cambridge UP position unresolved for in-scope territories.
- Any anonymous probe returns 200 on an atlas route (fail-closed breach).

Soli Deo Gloria.
