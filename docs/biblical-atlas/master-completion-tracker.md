# Master Completion Tracker — EV-ATLAS-FINAL-001

**Directive:** `EV-ATLAS-FINAL-001.md` (autonomous completion, milestone-based) · **Owner/reviewer:** David George · **Agent:** Hermes · **Content baseline:** `6caa803e` · **Branch:** `hermes/ev-atlas-06r-batch-01-corrections` · **Production:** HOLD until M10 explicit authorisation.

Reporting discipline (§2.4): milestone completions, critical exceptions, unavoidable decisions only. Authoritative registers preserved: B1–B12 in `release-blockers.md` (+ `blocker-dispositions.md`), decisions in `review-decisions.md` (batch log) → consolidated at M09 in `master-authorial-decision-register.md`, divergence in `cross-resource-reconciliation.md`.

| M | Milestone | Status | Starting SHA | Ending SHA | Evidence / notes |
|---|---|---|---|---|---|
| M01 | Engineering environment stabilisation | **DONE** | `6caa803e` | `66009dea` | Root cause: stray `~/package.json`+`~/pnpm-lock.yaml` (Sept) flip Turbopack root inference → mixed module factories between worktree and sibling checkout (dev 500s); pinned root alone fatals on symlinked `node_modules`. Fix: real `node_modules` via NTFS hardlink tree (`cp -al`, zero extra disk) + `turbopack.root: __dirname` (infra commit `66009dea`; home files and sibling checkout untouched). **Verified:** 6 atlas routes compile+execute cleanly (307 anon + application-code time, zero ⨯/FATAL/factory errors), atlas 152/152, clean-protocol tsc exit 0, scoped eslint exit 0, tree clean. Authenticated full-render evidence queued to M06 (needs David's credentials; per directive M01 note). Skill updated |
| M02 | Theological/authorial review preparation (all 14 areas) | **DONE (prepared)** | `6f8446b2` | (this commit) | All 14 areas deep-analysed (3 parallel agents, KJV fetched-and-compared evidence in `review-pack/analysis/`); 11 objective correction groups applied autonomously (M02-F01…F11, ledger); pack generator gaps fixed at root (TR-07/08 plates, TR-12 coverage, TR-13 excerpts, `).;`); **152/152, tsc 0, eslint 0**; packs regenerated (14 fresh checksums); consolidated dossier `consolidated-authorial-review.md` with empty decision fields. Batch 1 unchanged, awaiting final confirmation. **No area approved** |
| M03 | Artwork correction + creative completion | **DONE (specs)** | `5a7bd412` | (this commit) | All 11 plates visually inspected by agent against register + M03 criteria (`review-pack/artwork-agent-inspection.md`, five-state board): plate 02 corrections NOT satisfied in proof (chromosome panel; unlabelled maternal line; 9-person milestone divergence) → corrected edition required per decision; plate 06 NOT satisfied ("Permanent Dwelling" heading) → spec written; plates 04/08/09 satisfied in proof (ram; never-lost; "no need"); plates 05/07/10 substantially satisfied with conditional items; plate 03 divergence (six covenants incl. Edenic). Consolidated specs `artwork-correction-specs.md`; panoramic Rod & Dove: **no actual file exists** — composition/prompt/layout spec `panoramic-rod-dove-spec.md` (spec state only; prompt ≠ illustration); `consolidated-asset-request.md` = one actionable 14-item list. No drafts generated, nothing imported, no correction closed |
| M04 | Master teaching resource regeneration | **DRAFT v0 PREPARED** | `46e2ff9` | (this commit) | Candidate collection v0 built + verified (`resource-candidates/`): epilogue companion study DOCX (R12), epilogue teaching manuscript DOCX (R13), poster/deck DRAFTS with artwork placeholder (R10/R11 blocked by R8), approved-changes compilation (single regeneration input), manifest sha256 per file; generator `build_candidate_docs.py` deterministic; read-back assertions passed. Unapproved refinements NOT represented as final (everything watermarked draft/pending-review). Coordinated master regeneration (book/workbook/10 posters/10 decks) remains ONE pass after M09 decisions per AUTH-002 §2; documentary = brief+script only at that pass |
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

M03 — artwork correction & creative completion: inspect all 11 plates + registered corrections against the authoritative register; corrected editions as new assets (never overwrite); panoramic Rod/Dove artwork — no actual file supplied, so prepare production-ready prompts + exact layout spec + consolidated asset request (no fabricated provenance); visual standards checklist. Then M04 candidate collection AFTER all seven batches' decisions land (policy: one coordinated regeneration).
