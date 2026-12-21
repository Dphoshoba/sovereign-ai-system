# Release Candidate Report — `v2.1-ev-atlas-rc1` (EV-ATLAS-FINAL-001 M08)

**Candidate:** branch `hermes/ev-atlas-06r-batch-01-corrections`, tagged `v2.1-ev-atlas-rc1` (local tag only — nothing pushed, nothing deployed). **Production HOLD stands; M10 release NOT authorised.** A technically prepared candidate is not release-ready: every item in "Outstanding" below gates M09/M10.

## Verification chain (all executed, all evidence on disk)

| Gate | Result | Evidence |
|---|---|---|
| Atlas test suite | **153/153 passed** (152 baseline + R8 render test) | this report's commit; `tests/biblical-atlas/` |
| Full-repo suite | **4,562 passed / 17 failed (11 files)** | failing population = blocker B12 exactly (credential-dependent, missing media fixtures, slow-FS route-auth timeouts); **zero atlas failures**; superseded by exact-name baseline reproduction at M09 — see `m09-baseline-comparison.md` (12 exact-name shared failures, zero regressions attributable, flaky periphery demonstrated by isolation re-runs) |
| Clean-protocol type-check | **tsc --noEmit exit 0** (dev server stopped, `.next/dev/types` quarantined) | `/tmp/tsc-r8.txt` |
| Scoped ESLint | **exit 0** (raw binary, atlas surfaces + candidate generator) | `/tmp/eslint-r8.txt` |
| Production build | **exit 0** — Turbopack compile 6.4 min, TypeScript stage, static generation complete | `/tmp/m08-build3.log` (`BUILD_EXIT=0`); run under `systemd-run --user --scope` (unit `ev-atlas-m08-build`) after two worker-cgroup OOM kills (dmesg: `oom-kill … hermes-worker-proc_*.scope`) |
| Scripture references — app content | V1 audit green (all structured refs range-valid, KJV-tagged) | atlas suite |
| Scripture references — resources | DOCX/PPTX 1,015 mentions valid; **13 PDFs 360 mentions, 0 invalid** | `review-pack/pdf-inspection-evidence.json` |
| Scripture references — artwork lettering | 23 colon-form transcriptions, 0 invalid | M05 commit `cbb589f` |
| Fail-closed governance | anonymous: atlas pages → 307 `/login`; artwork + thumbnail routes → 404 | live probes on dev (port 3111), 2026-12-18 |
| Rendered placement + accessibility | gallery markup 12 imgs w/ alt + state badges; epilogue view renders approved panorama w/ alt + "Artwork: approved" | markup tests (153/153) |
| R8 master artwork integrity | intaken byte-identical: sha256 `1d58439bd3919e1be524237d946be73f297bca4c922660dca88c986f8138cdd6`, 3,431,525 B, 1670×941; inventory + thumbnail allowlist re-hash tests pass | `review-decisions.md` R8 record |
| Candidate documents | read-back assertions (headings/safeguards/tables/slides/PDF structure/manifest checksums) | `resource-candidates/v0/epilogue/manifest.json` |

## Reproduce

```
git checkout v2.1-ev-atlas-rc1
npx vitest run tests/biblical-atlas/          # 153/153
NODE_OPTIONS=--max-old-space-size=4096 npx tsc --noEmit   # 0 (dev server stopped)
systemd-run --user --scope bash -c 'NODE_OPTIONS=--max-old-space-size=4096 npx next build'  # 0
```

## Outstanding (gate M09/M10 — unchanged by this candidate)

1. **Theological decisions:** Batch 1 final confirmation + 14 area decisions (`consolidated-authorial-review.md`), M09 package A–G.
2. **Artwork:** plates 02 + 06 corrected editions (REQUIRED), front-matter proof decision, conditional v2s (03/05/07/10), R9 cinematic variant — `asset-intake-manifest.md`.
3. **M06 authenticated walkthrough** against this candidate (`m06-authenticated-walkthrough.md`; David's credentials, entered by David).
4. **Cambridge UP permission** for UK PDF distribution — draft prepared, NOT sent (§2.2).
5. **Integration:** merge `origin/main` (ahead 658/behind 12) applying the single `vercel.json` union recipe (`m07-integration-storage-readiness.md`) — human-authorised step.
6. **Coordinated master regeneration** (book/workbook/posters/decks incl. R8 artwork) — ONE pass after M09 (AUTH-002 §2).
7. Blockers B1–B12 dispositions unchanged (`release-blockers.md`); B12 to be re-verified on production-grade CI before any promotion.

**Soli Deo Gloria — To God Alone Be the Glory.**

## Addendum — FINAL-005 §9: production build against the actual final release candidate (2026-12-21)

RC1 tag `v2.1-ev-atlas-rc1` @ `94e0c6a2` is historical; the verification below covers the **actual final candidate**: branch `hermes/ev-atlas-06r-batch-01-corrections` @ `3a84fa91` (FINAL-002 §1/§2 refinements, corrected artwork v2 + plate 06 v3, FINAL-005 reconciliation: shared Hebrews 7:22 wording, deck restoration, partial rebuilds).

- `next build` via `systemd-run --user --scope` + `NODE_OPTIONS=--max-old-space-size=4096`: **BUILD_EXIT=0** — compiled in 4.3 min, TypeScript finished in 5.7 min, 685/685 static pages generated in 67 s (7 workers). Same recipe as the M08 RC1 build; dev server stopped during the build, restarted afterwards for the walkthrough preview.
- Gates at this candidate: atlas suite **166/166** (incl. FINAL-005 Hebrews 7:22 shared-wording pin), tsc `--noEmit` 0, eslint 0.
- Integration rehearsal at `3a84fa91`: ahead 670 / behind 12, exactly one conflict (`vercel.json`, union recipe unchanged); anonymous probes fail-closed (hub 307, gallery 307, artwork v3 route 404).
- Tagging: a final-candidate tag is deferred to M10 authorisation (no tagging/deployment performed under HOLD).
