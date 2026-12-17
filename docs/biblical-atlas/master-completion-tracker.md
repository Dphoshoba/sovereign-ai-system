# Master Completion Tracker — EV-ATLAS-FINAL-001

**Directive:** `EV-ATLAS-FINAL-001.md` (autonomous completion, milestone-based) · **Owner/reviewer:** David George · **Agent:** Hermes · **Content baseline:** `6caa803e` · **Branch:** `hermes/ev-atlas-06r-batch-01-corrections` · **Production:** HOLD until M10 explicit authorisation.

Reporting discipline (§2.4): milestone completions, critical exceptions, unavoidable decisions only. Authoritative registers preserved: B1–B12 in `release-blockers.md` (+ `blocker-dispositions.md`), decisions in `review-decisions.md` (batch log) → consolidated at M09 in `master-authorial-decision-register.md`, divergence in `cross-resource-reconciliation.md`.

| M | Milestone | Status | Starting SHA | Ending SHA | Evidence / notes |
|---|---|---|---|---|---|
| M01 | Engineering environment stabilisation | **IN PROGRESS** | `6caa803e` | — | Turbopack root-inference + symlinked-node_modules defect diagnosed (stray `~/package.json`+`~/pnpm-lock.yaml` from Sept flip root to home → mixed module factories; pinned root → symlink fatal). Fix: real `node_modules` via NTFS hardlink tree (`cp -al`, running) + `turbopack.root: __dirname` (uncommitted). Remaining: page-compile verification (not middleware 307), commit, skill update |
| M02 | Theological/authorial review preparation (all 14 areas) | NOT STARTED (Batch 1 done) | — | — | Batch 1 (TR-01/02): corrected per AUTH-001/002, F01 wording verbatim-verified, checksums TR-01 `391e481fe88adc10` / TR-02 `43d67ed069a09fb5` — **ready for consolidated final confirmation, not independently approved**. Batches 2–7 (TR-03…TR-14): prepare without per-batch approval stops → one consolidated dossier `consolidated-authorial-review.md` |
| M03 | Artwork correction + creative completion | NOT STARTED | — | — | 11 plates + register entries to inspect; plate 02 corrected edition spec exists (`review-pack/plate-02-correction-spec.md`); panoramic Rod/Dove artwork: no actual file supplied — prepare production prompts/layout spec + asset request; no fabricated provenance; all final artwork needs human acceptance |
| M04 | Master teaching resource regeneration | BLOCKED-BY-DESIGN | — | — | Waits for all 7 batches prepared + objective corrections; then ONE consolidated candidate collection (book/workbook/posters/presentations/epilogue resources); documentary = brief+script only, release-scope decision David's; governance per file (bytes, sha256, provenance, version, status) |
| M05 | Editorial & Scripture verification | PARTIAL (V1/V3 machine gates green) | — | — | Full cross-surface consistency pass after M04 candidate; permissions assessment exists (`scripture-permissions-assessment.md`) — complete territory/format matrix; no external correspondence without authorisation |
| M06 | Authenticated platform verification | NOT STARTED | — | — | Visual matrix (390/768/1440, light/dark) + role-based security (anon/non-editor/editor) + editor download checksum proof; needs credentials → consolidated walkthrough session for David (queued; no credentials via chat) |
| M07 | Integration & storage readiness | PREPARED (06R analysis stale → refresh) | — | — | Refresh origin/main, merge base, divergence, predicted conflicts (`vercel.json` crons — no blind union); isolated rehearsal branch; storage brief refresh (39 MiB baseline stale); no production changes |
| M08 | Consolidated release candidate | NOT STARTED | — | — | Full verification chain incl. production build, 11-failure baseline reassessment, reproducibly tagged candidate, `release-candidate-report.md` |
| M09 | Consolidated final authorial acceptance | NOT STARTED | — | — | One decision package A–G (`master-authorial-decision-register.md`, executive dossier); release-scope Option A recommended unless evidence differs |
| M10 | Controlled production release | **NOT AUTHORISED** | — | — | Explicit authorisation + all mandatory blockers closed required; runbook `final-release-runbook.md` prepared at M08 |

## Human decisions queue (consolidated for M09 — do not suspend other work)

1. Batch 1 final confirmation: TR01-F01 + TR02-F01 passages (returned verbatim, awaiting).
2. Batches 2–7 decisions (after consolidated dossier delivered).
3. Plate 02 corrected artwork — actual replacement file supply + inspection.
4. Front-matter proof — visual inspection decision.
5. Rod & Dove / panoramic artwork — actual files or approval of generated drafts (M03).
6. M06 credentialed walkthrough participation.
7. Scripture permissions — correspondence/licensing authorisation (M05).
8. Release scope Option A/B + production authorisations (M09).

## Next executable task

M01: await hardlink-copy completion → verify actual atlas page compilation in dev (log evidence, not 307) → commit infra fix (`next.config.ts` turbopack.root + node_modules note) → update `ev-atlas-phase-workflow` skill → then M02 batches 2–7 preparation.
