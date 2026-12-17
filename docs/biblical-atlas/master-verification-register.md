# Biblical Atlas — Master Verification Register (EV-ATLAS-06 §3)

**Statuses:** Not started · In progress · PASS · FAIL · BLOCKED · Not applicable.
**Rule:** automated verification never equals human approval. Reviewer legend: **HG** = Hermes Agent (automated), **DG** = David George (designated authorial reviewer, assignment pending explicit confirmation).
**Release-blocking classes:** RB = blocks any production release · RB-E = blocks editor-facing publication · NB = non-blocking (quality/tracking).

## V1 — Scriptural accuracy (detail: `scripture-verification-register.md`)

| id | Requirement | Affected | Method | Evidence | Reviewer | Status | Outstanding | Class |
|---|---|---|---|---|---|---|---|---|
| V1-01 | Book/chapter/verse existence + ranges, all structured refs | all chapters, explorers, covenants, timeline, genealogies, gallery, front matter | versification audit vs committed KJV fixture | `atlas-scripture-audit.test.ts` (300+ refs, 0 invalid) | HG | PASS | human confirmation remains `unverified` per record | RB (human sign-off) |
| V1-02 | Prose Scripture mentions valid | captions, bodies, qualifications | regex extraction + versification | same test (200+ mentions, 0 invalid) | HG | PASS | — | NB |
| V1-03 | Resource-binary refs valid | 13 docx/pptx resources | `audit_resource_refs.py` | 1,015 mentions, 0 invalid | HG | PASS | — | NB |
| V1-04 | PDF resource refs | 13 PDFs incl. posters | manual (no stdlib extractor) | listed in script output | DG | BLOCKED | manual inspection | RB-E |
| V1-05 | Translation consistency (KJV) | everything | machine | all refs `translation:"KJV"` (test) | HG | PASS | — | NB |
| V1-06 | Verbatim quotation accuracy | dedication, epilogue | independent fresh KJV fetch compare | Romans 11:36 verbatim; Psalm 115:1 exact partial | HG | PASS | — | NB |
| V1-07 | Genealogy ordering vs source (generator-independent) | Matthew/Luke datasets | position-monotonic name search in snapshots; snapshots vs fresh independent fetch (byte-identical) | test + register | HG | PASS | — | RB (human sign-off) |
| V1-08 | Person-count composition clarified | both datasets | count/name assertions | 41/76 pinned; Jesus incl., God excl., women as notes, duplicates distinct | HG | PASS | — | NB |
| V1-09 | Repeated-name disambiguation | genealogy explorer | collision flags + counts | 14 collisions never equated (Phase-03 tests retained) | HG | PASS | — | NB |
| V1-10 | Elided references | ch03 "9:15" | flag retention test | flagged, not normalised | DG | BLOCKED | editorial decision | NB |
| V1-11 | Translation permissions/attribution | publication territories | analysis | KJV public domain; UK Crown-copyright caveat recorded | DG | BLOCKED | counsel/publisher confirm for UK print | RB (print only) |
| V1-12 | Contextual relevance of citations | all teaching | human reading | — | DG | Not started | per-area with V2 | RB |

## V2 — Theological integrity (detail: `theological-review-register.md`)

| id | Requirement | Affected | Method | Evidence | Reviewer | Status | Outstanding | Class |
|---|---|---|---|---|---|---|---|---|
| V2-01 | Classification discipline preserved | all content | machine (badges + wording tests) | 143-test suite | HG | PASS | — | NB |
| V2-02 | 14 mandatory review areas decided | see register table | human review | machine evidence per area pre-linked | DG | Not started | decision + timestamp per area | RB |
| V2-03 | Epilogue passage chain (Ps110/Acts2:33/Heb12/1Cor15) | rod explorer | human | synthesis labels pinned by tests | DG | Not started | — | RB |
| V2-04 | Spirit as divine Person; no coercion; no immunity claims | rod, salvation, kingdom | machine wording pins | tests PASS | HG | PASS | human confirmation | RB (human sign-off) |
| V2-05 | No automated theological certification claimed | everywhere | provenance/status audit | all records draft/unverified | HG | PASS | — | RB |
| V2-06 | Scripture wording unmodified to fit interpretation | Phase-06 diff | diff review | only content edit = reviewer assignment | HG | PASS | — | RB |

## V3 — Editorial & resource consistency (detail: `editorial-reconciliation-report.md`)

| id | Requirement | Affected | Method | Evidence | Reviewer | Status | Outstanding | Class |
|---|---|---|---|---|---|---|---|---|
| V3-01 | File integrity, checksums | 29 resources + thumbs | machine, every test run | PASS | HG | PASS | — | RB |
| V3-02 | Titles/ordering vs baseline | workbook, decks, posters | extraction compare | PASS; known "The Kingdom" variance (Phase-02 flag 1) | HG | PASS | DG decision on variance | NB |
| V3-03 | 108-slide claim; deck↔chapter mapping | master + 10 decks | zip structure count | 108 slides + 108 notes confirmed | HG | PASS | — | NB |
| V3-04 | Workbook exercises | workbook | human | structure verified (493 lines, 10 sections) | DG | BLOCKED | exercise-by-exercise review | RB-E |
| V3-05 | Poster/PDF content | 13 PDFs | human | — | DG | BLOCKED | manual inspection | RB-E |
| V3-06 | Version relationships; originals untouched | all | registry design + tests | PASS | HG | PASS | — | RB |
| V3-07 | Copyright/distribution | all resources | analysis + human | own-works authorship; KJV caveat; third-party stock check pending | DG | BLOCKED | confirm during V3-05 | RB |
| V3-08 | Epilogue collection separate & honest | 6 entries | tests | PASS (5 missing dated notes; Rod & Dove artwork not supplied → not imported) | HG | PASS | supply files when they exist | NB |

## V4 — Artwork, visual & accessibility (detail: `artwork-correction-register.md`, `visual-verification-matrix.md`)

| id | Requirement | Affected | Method | Evidence | Reviewer | Status | Outstanding | Class |
|---|---|---|---|---|---|---|---|---|
| V4-01 | Inspection sheet, 11 plates | gallery | prepared doc (per-asset: id, original, defect, correction, corrected version, refs, decision, evidence) | correction register + gallery metadata | DG | In progress | per-plate decisions | RB |
| V4-02 | 10 corrections assigned to identified reviewer | register | §5/§7 designation | David George assigned (pending confirmation); none auto-approved | DG | In progress | confirm assignment; work entries | RB |
| V4-03 | Captions never treated as image correction | register rule | doc rule + plate states | all plates still pending-review/corrections-required | HG | PASS | — | RB |
| V4-04 | Authenticated visual matrix (Phases 01–05+04A), 3 viewports × light/dark | 17 surfaces | manual walkthrough (procedure in matrix; agent lacks credentials; browser automation unstable) | matrix all ⬜ | DG | BLOCKED | full walkthrough + saved screenshots | RB |
| V4-05 | Accessible markup semantics | all surfaces | machine (render tests: labels, roles, alt, focus, dialogs) | PASS | HG | PASS | screen-reader live pass in V4-04 | RB-E |
| V4-06 | Contrast pairings | theme | machine (WCAG AA unit tests; gold-on-cream banned) | PASS | HG | PASS | — | NB |

## V5 — Technical integrity & performance

| id | Requirement | Affected | Method | Evidence | Reviewer | Status | Outstanding | Class |
|---|---|---|---|---|---|---|---|---|
| V5-01 | 128 existing tests retained | suite | machine | **143/143** (128 + 11 V1 + 4 V5) | HG | PASS | — | RB |
| V5-02 | Full-repo type-check (clean protocol) | repo | tsc, dev server stopped, corrupt generated types quarantined | **exit 0** (`/tmp/tsc-atlas06b.txt`; acceptance §11) | HG | PASS | — | RB |
| V5-03 | Scoped ESLint | atlas dirs | machine | **exit 0** (acceptance §11) | HG | PASS | — | RB |
| V5-04 | Production-equivalent build, isolated | repo | `next build` | **exit 0** — compiled 9.1 min, build-TS passed, 685/685 pages, all atlas routes dynamic; two OOM-killed attempts (runner cgroup) resolved via `systemd-run` 6G scope; Turbopack rejects symlinked node_modules (acceptance §11) | HG | PASS | — | RB |
| V5-05 | Route/link integrity | all surfaces | new `atlas-links.test.ts` | PASS — **caught + fixed the Phase-05 download-seam bug** (resource-id vs fact-key) | HG | PASS | — | RB |
| V5-06 | Resource checksum verification | registry | tests re-hash disk | PASS | HG | PASS | — | RB |
| V5-07 | Performance inspection | gallery/resources | size analysis | thumbs ≤84 KB lazy; full-res dialog-only; no embedded docs; ceilings documented | HG | PASS | — | NB |
| V5-08 | Platform baseline comparison | repo | ext4 dual-worktree protocol | Phase 05: identical 11 failures baseline↔branch (zero regressions); Phase 06 recheck in acceptance §12 | HG | PASS (P5) | P6 recheck | RB |
| V5-09 | 11 env failures ≠ release risk | platform tests | domain analysis | zero atlas references; 2 route-auth timeout tests should pass on CI hardware (flagged) | HG | PASS | CI-hardware confirmation | NB |

## V6 — Security & publication governance (detail: `security-verification-report.md`)

| id | Requirement | Affected | Method | Evidence | Reviewer | Status | Outstanding | Class |
|---|---|---|---|---|---|---|---|---|
| V6-01 | Anonymous rejection (pages + endpoints) | all | live probes | uniform 307/404 | HG | PASS | — | RB |
| V6-02 | Non-editor authenticated rejection | all | manual (needs account) | — | DG | BLOCKED | walkthrough step | RB |
| V6-03 | Editor access works | all | manual | — | DG | BLOCKED | walkthrough step | RB |
| V6-04 | Traversal/unknown-id/manipulation | endpoints | probes + unit | PASS | HG | PASS | — | RB |
| V6-05 | Static/metadata/sitemap exposure | repo | find/grep | public/ clean; no sitemap/robots exist; noindex | HG | PASS | — | RB |
| V6-06 | Headers, containment, cache isolation | endpoints | source assertions + unit | PASS | HG | PASS | header observation on live download (V6-03) | RB |
| V6-07 | Publication eligibility fail-closed | guards | tests | PASS | HG | PASS | — | RB |
| V6-08 | Persisted approval mechanism assessment | governance | analysis | git-based sufficient; Prisma transition plan documented; no migration introduced | DG | PASS (analysis) | DG decision if runtime toggles wanted | NB |
| V6-09 | Build packaging excludes draft bytes | `.next` | post-build inspection | **PASS** — zero docx/pptx/zip/pdf/plate/thumb bytes in `.next` (336 MB output); acceptance §11 | HG | PASS | — | RB |

## V7 — Integration & operational readiness (detail: `integration-readiness-report.md`)

| id | Requirement | Affected | Method | Evidence | Reviewer | Status | Outstanding | Class |
|---|---|---|---|---|---|---|---|---|
| V7-01 | Lineage analysis (read-only) | repo | git merge-base/merge-tree | main `297352d2` ↔ atlas `4e64d46f`, base `d564ce13`, 12 vs 643 commits, prod `19ff97b7` = ancestor | HG | PASS | — | RB (decision) |
| V7-02 | Conflict prediction | merge | merge-tree dry-run | single conflict: `vercel.json` (cron union) | HG | PASS | — | RB |
| V7-03 | Integration + rollback strategy | release | documented proposal | integration-readiness-report | DG | BLOCKED | authorisation (separate) | RB |
| V7-04 | Production storage proposal | resources | documented (nothing provisioned) | resource-delivery-architecture + §10 of integration report | DG | PASS (proposal) | authorisation to provision | RB |
| V7-05 | Biblical-authority dependencies carried | governance docs | presence check | EV-BIBLE-AUTHORITY-001 atlas-lineage-only — must ride along | HG | PASS | — | RB |

**Gate summary:** V1 machine PASS / human pending · V2 human pending · V3 machine PASS / human pending · V4 BLOCKED on credentials + reviewer decisions · V5 PASS (final runs recorded in acceptance report) · V6 machine PASS / authenticated BLOCKED · V7 analysis PASS / authorisations pending. **Per §15: production release cannot be recommended while any RB item is unresolved — see `release-blockers.md`.**
