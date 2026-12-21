# Biblical Atlas — Programme Record

**Programme:** Echoes & Visions Interactive Biblical Atlas — *From Creation to Eternity*
**Author:** David George · **Engineering:** Hermes Agent
**Cumulative record — every phase appends here; later phases must not repeat completed work.**

---

## Phase status

| Phase | Scope | Status |
|---|---|---|
| EV-ATLAS-01 | Foundation and content architecture | **Complete** (see `acceptance-report.md`) |
| EV-ATLAS-02 | Import the ten teaching chapters from the master manuscript | **Complete, awaiting review** (see `EV-ATLAS-02-acceptance-report.md`, `import-reconciliation.md`) |
| EV-ATLAS-03 | Interactive timeline and genealogy explorers | **Complete, awaiting review** (see `EV-ATLAS-03-acceptance-report.md`, `timeline-source-register.md`, `genealogy-source-register.md`) |
| EV-ATLAS-04 (+04A) | Covenant & theological explorers; "Rod of His Strength" epilogue | **Complete, awaiting review** (see `EV-ATLAS-04-acceptance-report.md`, `theological-source-register.md`, `visual-verification-matrix.md`) |
| EV-ATLAS-05 | Illustration gallery & resource centre | **Complete, awaiting review** (see `EV-ATLAS-05-acceptance-report.md`, `resource-inventory.md`, `artwork-correction-register.md`, `resource-delivery-architecture.md`) |
| EV-ATLAS-06 | Comprehensive verification & publication readiness | **Complete, awaiting review — HOLD on release** (see `EV-ATLAS-06-acceptance-report.md`, `master-verification-register.md`, `release-blockers.md`) |
| EV-ATLAS-06R | Release blocker resolution | **Complete — HOLD stands** (see `EV-ATLAS-06R-acceptance-report.md`, `blocker-dispositions.md`, `review-pack/`) |
| EV-ATLAS-07 | Publication workflow / release | Not started (requires explicit authorisation) |

**Unresolved release dependency (all phases):** the live production deploy runs the BA L2 lineage (`19ff97b7`), which has **diverged** from `origin/main`. The atlas branches build on the BA L2 lineage. Before any atlas release, the divergent lineages must be reconciled under separate authorisation — no phase may merge or deploy until then.

## Repository facts (Phase 01)

- Platform repository: `echoes-visions-nextjs-cta` (origin `Dphoshoba/sovereign-ai-system`).
- **Base:** `19ff97b7` — the BA L2 production lineage (`fix(editorial): honour L2 for Cat B/D pastoral eligibility`). This is what is actually deployed live (hourly monitor is pinned to it) and it is the lineage that carries the biblical governance libraries. Note: `origin/main` (`297352d2`) and the BA L2 lineage have **diverged** — neither contains the other. Reconciliation is an operations matter outside this phase.
- Work happens in a dedicated git worktree/branch `hermes/ev-atlas-01-foundation` so the hundreds of unrelated uncommitted changes in the primary checkout stay untouched.

## Architecture decisions (Phase 01)

1. **Registry-first, no database.** The ten chapters live in a typed, version-controlled registry (`lib/biblical-atlas/registry.ts`) using repository-convention hand-rolled validators. No Prisma changes, no new dependencies (spec §5).
2. **Reuse of existing governance.** The atlas layout authenticates through the same Supabase + `canPublishAsEditor` gate as `/admin`. The atlas publication guard mirrors the `lib/publishing/publication-guard.ts` block-reason convention and **extends, never relaxes**, `EV-BIBLE-AUTHORITY-001` (human L2 authority, no fabricated verification).
3. **Fail-closed everywhere.** Chapters are draft until: valid metadata + recorded human editorial approval (identity + timestamp) + scripture verification + artwork verification where illustrations exist + real teaching content. Placeholder chapters can never pass.
4. **No invented content.** Teaching summaries, scriptures, sections, questions and applications are empty until the master manuscript is imported (EV-ATLAS-02). Subtitles are `null` rather than invented.
5. **Protected preview, no leaks.** The whole `/biblical-atlas` subtree is editor-only while every chapter is draft, and carries `robots: noindex/nofollow` metadata. The repository has no `sitemap.ts`/`robots.ts`, so no sitemap exclusion was needed. Resource manifest entries are all explicitly `unavailable` with `href: null` — broken links cannot render.
6. **Deferred routes.** `/biblical-atlas/timeline`, `/genealogies`, `/covenants` and a standalone `/resources` route were validated as non-conflicting but **not** created: there is no content to serve, and empty placeholder pages would violate spec §9 ("do not publish placeholder chapters or provide broken resource links"). Resources render as a landing-page section with explicit unavailable states. Add the routes in the phase that supplies their content.
7. **Translation policy reconciliation.** Spec §6 sets **KJV** as the atlas default (public-domain, safe for downloads/printables). Platform policy `EV-BIBLE-AUTHORITY-001` §3 authorises **ESV** as the exclusive *article primary-source pathway* and treats KJV as a distinct detectable identity (`scripture:kjv`). These do not conflict: the ESV-exclusive pathway governs article research audits; atlas citations record their translation explicitly per reference. No code paths were altered.
8. **Styling.** Atlas-scoped CSS (`app/biblical-atlas/atlas.css`) with explicit foreground/background pairings from `lib/biblical-atlas/theme.ts`. Every declared text pair is asserted ≥ WCAG AA 4.5:1 in tests, and the gold-on-cream failure (≈2:1) is pinned by a test so it can never be reintroduced. No global CSS or Tailwind config changes (avoids touching shared files).

## Module map

```text
lib/biblical-atlas/        types.ts · registry.ts · validation.ts · publication-guard.ts · theme.ts
components/biblical-atlas/ AtlasNav.tsx · ChapterCard.tsx · ScriptureReference.tsx
app/biblical-atlas/        layout.tsx (auth+noindex) · page.tsx · [slug]/page.tsx · atlas.css
tests/biblical-atlas/      atlas-foundation.test.ts   (npm run test:atlas)
docs/biblical-atlas/       README.md · EV-ATLAS-01.md · editorial-standards.md · acceptance-report.md
```

## Requirements for EV-ATLAS-02

1. Supply the authoritative master manuscript; import per-chapter teaching content into the registry (or a per-chapter content module if the manuscript size warrants it) **without inventing anything**.
2. Record scripture verification (verifier identity + timestamp) per chapter; artwork verification where illustrations are added (alt text mandatory).
3. Human editorial approval flow: who approves, where the approval is recorded (registry edit + git history is the Phase-01 mechanism; a database-backed flow is only needed if approvals must change without deploys).
4. When the first chapter is approved, switch the layout gate from whole-atlas editor-only to per-chapter `isAtlasChapterPubliclyAvailable()` for public rendering, keeping the editor preview for drafts.
5. Only then create `/timeline`, `/genealogies`, `/covenants`, `/resources` routes with real content.

---

## Phase 02 record (EV-ATLAS-02)

**Branch:** `hermes/ev-atlas-02-teaching-chapters` from accepted baseline `3f0915d6`.
**Source:** `From_Creation_to_Eternity_Revised_Master.docx`, sha256 `aa2a5eda…12c6b2`, extracted 2026-12-16 — full detail in `import-reconciliation.md`.

### Decisions

1. **Reproducible importer over hand-transcription.** `scripts/atlas/import_manuscript.py` parses the docx and generates typed content modules under `content/biblical-atlas/` (marked generated, provenance header with source checksum). Manuscript revisions re-run the importer; the git diff *is* the reconciliation.
2. **Artwork is never public until verified.** Plates live in `content/biblical-atlas/artwork/` (outside `public/` — no public asset URL exists) and are served only through `/api/biblical-atlas/artwork/[file]`, which is editor-gated, allowlisted by exact filename (traversal impossible) and returns a uniform 404 to everyone else. Every plate carries an explicit lifecycle state; import sets `pending-review` (plate 02 `corrections-required` — chromosome claims). The publication guard blocks any chapter with a plate short of `verified`/`approved`.
3. **Typeset teaching, not image lettering.** Arrow progressions render as accessible ordered lists; captions (which carry editorial qualifications and take precedence over artwork) render as text beside the plate.
4. **No invented structure.** The manuscript has no dated chronology, no tables, no discrete key-truths or summary fields — those stay empty/null and render honest "awaiting" states; components exist and activate when editorial supplies data.
5. **Client components kept to one.** Only `ReadingProgress` is `"use client"`; everything else is server-rendered.
6. **WSL native-dependency workaround (documented per §11).** `node_modules` was installed on Windows; running tooling under WSL needed Linux native bindings added *into the gitignored node_modules* via `npm pack` + extract, matching each package version: `@rolldown/binding-linux-x64-gnu` (vitest), `lightningcss-linux-x64-gnu` + copy into `lightningcss/` (Next CSS), `@tailwindcss/oxide-linux-x64-gnu` (Tailwind), `@esbuild/linux-x64` (tsx scripts), `@img/sharp-linux-x64` + `@img/sharp-libvips-linux-x64` (sharp — needed by some platform tests under WSL; added EV-ATLAS-05). Next fetches `@next/swc-linux-x64-gnu` into `~/.cache/next-swc` by itself. No package.json dependency changes; Windows-side tooling unaffected.
7. **Approval workflow stays git-based** (review block edit + commit = audited human approval). DB-backed proposal documented in `import-reconciliation.md` §"Editorial approval architecture" — no schema change made.

### Module map additions (Phase 02)

```text
scripts/atlas/import_manuscript.py          — reproducible manuscript importer
content/biblical-atlas/                     — GENERATED chapters/*.ts · front-matter.ts · sources.ts · artwork/ (non-public)
lib/biblical-atlas/types.ts                 — extended: artwork states, progressions, external resources, content/front-matter/sources types
lib/biblical-atlas/registry.ts              — merges imported content; v0.2.0; provenance per chapter
components/biblical-atlas/                  — + ReadingProgress (client) · ChapterContents · TeachingSection · ProgressionDiagram · ComparisonTable · IllustrationViewer · KeyTruths · ChapterPractice
app/api/biblical-atlas/artwork/[file]/      — authenticated plate route (uniform 404)
app/biblical-atlas/[slug]/page.tsx          — full chapter experience
tests/biblical-atlas/atlas-import.test.ts   — 22 Phase 02 tests (41 total, all passing)
docs/biblical-atlas/                        — + EV-ATLAS-02.md · import-reconciliation.md · EV-ATLAS-02-acceptance-report.md
```

### Requirements for EV-ATLAS-03

1. Editorial review of the ten plates (corrections list in `import-reconciliation.md` Flags) and scripture verification pass — record identity + timestamp per chapter.
2. Director login walkthrough of the protected preview (mobile/tablet/desktop, light/dark).
3. Timeline/genealogy/covenant explorer routes — must not invent dates the manuscript disclaims; genealogy explorer must carry the Matthew-Solomon/Luke-Nathan distinction and the traditional-interpretation label.
4. When the first chapter reaches approved+verified, relax the layout gate to per-chapter `isAtlasChapterPubliclyAvailable()` (README Phase-01 decision 4).

---

## Phase 03 record (EV-ATLAS-03)

**Branch:** `hermes/ev-atlas-03-timeline-genealogies` from accepted baseline `cf0abf0d`.
**Sources:** timeline hand-authored from EV-ATLAS-03 §4 + cited Scripture; genealogies generated from committed KJV snapshots (bible-api.com, sha256-recorded in `genealogy-source-register.md`); milestones from the manuscript's chapter 02 progression.

### Decisions

1. **Generated from committed snapshots.** `scripts/atlas/build_genealogies.py` parses the committed KJV JSON snapshots into typed datasets; a test re-parses the same snapshots and asserts name-for-name equality — the datasets cannot silently drift from the recorded translation text.
2. **No dates, ever.** The timeline asserts no numeric chronology (test-enforced); sequence is narrative order and `chronologicalCertainty` records only Scripture-explicit ordering.
3. **Comparison is positional, not name-based.** Shared Abraham→David segment aligned position-by-position (14/14, zero mismatches; Judas/Juda flagged as spelling variant). Same-named men in different lines (Salathiel, Zorobabel, Eliakim) are explicitly NOT equated — flagged for editorial review.
4. **All §7 safeguards encoded in data and tests:** Luke's "as was supposed" preserved verbatim; maternal-line reading labelled traditional interpretation; "son-in-law" never asserted; Solomon/Nathan branch distinctness test-enforced; no chromosome/blood claims anywhere.
5. **Lists, not diagrams.** Both explorers render semantic ordered lists (native `<details>` disclosure, tablist, labelled search) — inherently the accessible alternative, keyboard-operable, no horizontal scroll on mobile, nothing implying consecutive generations.
6. **Newly developed content is labelled as such** in every provenance string and in the UI ("newly developed from Scripture") — never presented as manuscript text.

### Module map additions (Phase 03)

```text
scripts/atlas/build_genealogies.py             — KJV snapshot → typed datasets generator
content/biblical-atlas/sources/kjv/*.json      — committed KJV snapshots (provenance)
content/biblical-atlas/timeline.ts             — 18 typed events (draft, undated)
content/biblical-atlas/genealogies/*.ts        — GENERATED matthew-1 · luke-3 · sources + hand-authored milestones
lib/biblical-atlas/explorer.ts                 — aggregation + filter/search/compare helpers
lib/biblical-atlas/types.ts                    — extended: timeline/genealogy types, TIMELINE_ERAS
components/biblical-atlas/TimelineExplorer.tsx — client: era filter + native disclosure cards
components/biblical-atlas/GenealogyExplorer.tsx— client: tabs, search, detail panel, comparison
app/biblical-atlas/timeline/page.tsx           — explorer route (layout-gated, noindex)
app/biblical-atlas/genealogies/page.tsx        — explorer route (layout-gated, noindex)
tests/biblical-atlas/atlas-explorers.test.ts   — 29 Phase 03 tests (70 total, all passing)
docs/biblical-atlas/                           — + EV-ATLAS-03.md · timeline/genealogy source registers · EV-ATLAS-03-acceptance-report.md
```

### Requirements for EV-ATLAS-04

1. Complete the outstanding authenticated visual verification (Phase 01/02/03 carry-forward): mobile/tablet/desktop + light/dark screenshots of chapters AND both explorers.
2. Editorial: verify timeline descriptions and genealogy significance lines against the KJV; record identity + timestamp.
3. Plate corrections review (start: plate 02 chromosome claims).
4. Covenants explorer + resource downloads per phase spec; keep fail-closed publication until approvals recorded.
5. Resolve the divergent production lineage before any merge/deploy planning.

---

## Phase 04 record (EV-ATLAS-04 + 04A)

**Branch:** `hermes/ev-atlas-04-theological-explorers` from accepted baseline `7c63f724`.
**Scope:** covenant explorer + six thematic explorers + the EV-ATLAS-04A epilogue "The Rod of His Strength" (issued mid-phase, delivered on the same branch). Sources: master manuscript chapters 03–09 (manuscript-origin entries) + newly developed Scripture teaching (labelled per entry). Detail: `theological-source-register.md`.

### Decisions

1. **One shared view, seven datasets.** All explorers render through `ThemeExplorerView` + shared components (ProgressionDiagram, ComparisonTable, ChapterPractice, TeachingEntryCard, CovenantDetails) — no per-theme applications (EV-ATLAS-04 §3). Routes: `/covenants`, `/explore` hub, `/explore/[theme]` dynamic (unknown slug → `notFound()`); the whole subtree inherits the editor gate + noindex layout.
2. **Epilogue registered separately.** `EPILOGUE_EXPLORER` lives outside `THEME_EXPLORERS`; `getThemeExplorer()` resolves themes first, then the epilogue; the ten-chapter registry is untouched (test-enforced).
3. **Classification is data, rendered as text badges.** Every entry/table/provision set carries an EV-BIBLE-AUTHORITY-001-aligned classification; synthesis (rod↔Spirit, heavenly Zion, threefold frameworks) is `theological-interpretation` and says so in its own body text.
4. **Diagrams are semantic text structures.** AnchorVeilDiagram places the anchor *inside* the "within the veil" zone as DOM containment — a test asserts the structure, so the theological placement can never silently regress. RodOfStrengthDiagram composes it inside the Zion zone. Native `<details>` = the only interaction; zero client JS added this phase.
5. **No invented covenant signs.** Mosaic/Davidic/New record explicit "none identified/formally designated" statements; the Sabbath and Lord's Supper are described accurately without being labelled covenant signs.
6. **Visual verification consolidated, not fabricated.** `visual-verification-matrix.md` carries all Phase 01–04 outstanding visual checks in one matrix with a reproducible manual procedure; no cell is marked complete without a saved artifact.
7. **Dev-server artifact note.** Long-running `next dev` on NTFS/WSL can miss newly added route directories and corrupt `.next/dev/types` during route churn — restart the server (and clear `find .next/dev/types -type f -delete`) before trusting probes or tsc; `rm -rf` is denied by policy, targeted `find -delete` is the sanctioned cleanup.

### Module map additions (Phase 04)

```text
content/biblical-atlas/explorers/*.ts          — covenants + 6 themes + rod-of-his-strength (hand-authored, typed, provenance per record)
lib/biblical-atlas/explorer.ts                 — + THEME_EXPLORERS · EPILOGUE_EXPLORER · ATLAS_COVENANTS · getThemeExplorer · covenantComparisonTable
lib/biblical-atlas/types.ts                    — + ContentClassification · AtlasTeachingEntry · AtlasProvisionSet · AtlasThemeExplorer · AtlasCovenant
components/biblical-atlas/                     — + TeachingEntryCard · ThemeExplorerView · CovenantDetails · AnchorVeilDiagram · RodOfStrengthDiagram
app/biblical-atlas/covenants/page.tsx          — covenant explorer
app/biblical-atlas/explore/page.tsx            — hub (6 themes + epilogue + covenants)
app/biblical-atlas/explore/[theme]/page.tsx    — shared dynamic explorer route
tests/biblical-atlas/atlas-theology.test.ts    — 35 Phase 04/04A tests (105 total, all passing)
docs/biblical-atlas/                           — + EV-ATLAS-04.md · EV-ATLAS-04A.md · theological-source-register.md · visual-verification-matrix.md · EV-ATLAS-04-acceptance-report.md
```

### Requirements for EV-ATLAS-05

1. Complete the visual verification matrix (all ⬜ cells) — the single consolidated carry-forward for Phases 01–04.
2. Editorial verification pass: timeline descriptions, genealogy significance lines, covenant facets, explorer entries, epilogue synthesis — human identity + timestamp per record.
3. Plate corrections review (start: plate 02) and resource/download production per phase spec.
4. Incorporate the epilogue into illustration, resource and verification phases (EV-ATLAS-04A instruction).
5. Resolve the divergent production lineage before any merge/deploy planning.

---

## Phase 05 record (EV-ATLAS-05)

**Branch:** `hermes/ev-atlas-05-gallery-resources` from accepted baseline `8d673576`.
**Scope:** illustration gallery (`/gallery`), resource centre (`/resources`), protected resource delivery endpoint, canonical illustration registry (11 plates), consolidated artwork correction register (10 entries), typed resource registry (29 file-backed + 4 interactive tools + separate 6-entry epilogue collection). Registers: `resource-inventory.md`, `artwork-correction-register.md`, `resource-delivery-architecture.md`.

### Decisions

1. **No second artwork pipeline.** The existing protected artwork route was extended with a thumbnail allowlist (auth untouched); the new resources endpoint mirrors its exact fail-closed pattern (uniform 404 for anonymous/unknown/malformed). The security invariants live in one pure resolver (`resolveResourceDownload`) — unit-testable without Supabase.
2. **Byte honesty by generation.** `scripts/atlas/import_resources.py` (re-runnable) located every source file, copied/extracted into `content/biblical-atlas/resources/` (never `public/`), checksum-verified after copy, generated 480 px thumbnails, and emitted the generated facts module. Tests re-verify every checksum against disk. Byte-identical duplicates registered once with provenance notes; missing deliverables stay file-less with honest `missing` notes.
3. **Gallery joins, never duplicates.** Plate captions/alt/states stay owned by chapter + front-matter records (`buildGalleryPlates` join throws on drift); the gallery module adds only new metadata (dimensions, classification, version relations, correction ids).
4. **Native interaction.** Lightbox = `<dialog>` (platform focus trap, Esc); filters/search = native select/input in two client components — the only client JS added this phase.
5. **Landing manifest updated to reality.** Workbook + poster entries became available (editor-only links to the resource centre); the two Phase-01/02 tests asserting "everything unavailable" were repointed at the durable invariant (no broken links, honest notes) — their snapshot of pre-import reality had expired.
6. **Production delivery architecture documented, not built** (`resource-delivery-architecture.md`): Supabase Storage private bucket + signed-URL/proxy broker behind the same resolver seam; nothing provisioned.

### Module map additions (Phase 05)

```text
content/biblical-atlas/{gallery,corrections,resources}.ts   — plate registry, correction register, resource registry (+ generated resource-files.ts)
content/biblical-atlas/resources/                           — 29 verified draft files (~25 MB, git-tracked, non-public)
content/biblical-atlas/artwork/thumb_*.jpg                  — 11 generated thumbnails
scripts/atlas/import_resources.py                           — re-runnable copy/extract/verify/thumbnail importer
lib/biblical-atlas/gallery.ts · resource-delivery.ts        — join builders · pure download resolver
components/biblical-atlas/GalleryExplorer.tsx · ResourceExplorer.tsx
app/biblical-atlas/gallery/ · resources/                    — pages
app/api/biblical-atlas/resources/[id]/route.ts              — protected delivery
tests/biblical-atlas/atlas-gallery-resources.test.ts        — 23 new tests (128 total)
docs/biblical-atlas/                                        — + EV-ATLAS-05.md, resource-inventory.md, artwork-correction-register.md, resource-delivery-architecture.md
```

### Requirements for EV-ATLAS-06

1. Complete the visual verification matrix (now Phases 01–05, all ⬜ cells) with recorded evidence.
2. Editorial verification pass across chapters, explorers, plates and resources (identity + timestamp per record); assign correction-register reviewers and work the 10 open entries.
3. Consolidated theological/pastoral review per Phase 06 spec; publication workflow design against the documented delivery architecture.
4. Resolve the divergent production lineage before any merge/deploy planning.

---

## Phase 06 record (EV-ATLAS-06)

**Branch:** `hermes/ev-atlas-06-comprehensive-verification` from accepted baseline `8b9fbc9d`.
**Scope:** verification and controlled remediation only — no features. Seven gates V1–V7 consolidated in `master-verification-register.md`; nine new registers/reports; one real defect found and fixed; reviewer assigned to all 10 artwork corrections. **Disposition: HOLD on release** (`release-blockers.md` B1–B9).

### Outcomes that changed code (controlled remediation, §12)

1. **Download-seam bug (found by the new V5 link-integrity test):** Phase-05 download hrefs use resource ids (`res-*`) but `resolveResourceDownload` looked up generated fact keys — every real download would have 404'd for editors. Fixed at the root: resolver walks the registry chain (id → entry → fileId → facts); raw fact keys now rejected; regression pinned.
2. **Correction-register reviewer assignment** (§7): David George (designated per §5) — assignment explicitly pending confirmation, never approval; statuses remain `open`.
3. **New machine gates:** KJV versification fixture + `atlas-scripture-audit.test.ts` (11 tests: 300+ structured refs, 200+ prose mentions, genealogy ordering vs snapshots, counts/quotations); `atlas-links.test.ts` (4 tests); `audit_resource_refs.py` (1,015 refs in 13 binaries — 0 invalid).

### Decisions

1. **Verification data lives in docs, not types** — the registers are markdown with machine evidence links; no speculative typed register modules (the code-side registries already enforce the invariants).
2. **Honest BLOCKED states over manufactured passes** — every credential-dependent or human-judgment item is BLOCKED/Not started with the precise remaining action (`release-blockers.md`).
3. **Lineage analysis stayed read-only** — merge-tree dry-run predicts a single `vercel.json` cron conflict; strategy documented, nothing merged.
4. **Build isolation note:** Turbopack rejects symlinked node_modules ("points out of the filesystem root") — production builds must run in the real worktree, not ext4 link-worktrees (vitest tolerates symlinks; turbopack doesn't).

### Requirements for EV-ATLAS-07

1. Work `release-blockers.md` B1–B9 (human decisions, visual matrix, permissions, integration + storage authorisations).
2. Publication workflow build per Phase 07 spec against `resource-delivery-architecture.md` and the git-based (or approved persisted) approval mechanism.
3. Epilogue deliverable intake when files exist (import only real bytes + checksum).

**Soli Deo Gloria — To God Alone Be the Glory.**
