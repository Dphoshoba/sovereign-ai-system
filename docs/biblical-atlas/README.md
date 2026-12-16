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
| EV-ATLAS-03+ | Timeline / genealogies / covenants / resources content routes | Not started |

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
6. **WSL native-dependency workaround (documented per §11).** `node_modules` was installed on Windows; running tooling under WSL needed Linux native bindings added *into the gitignored node_modules* via `npm pack` + extract, matching each package version: `@rolldown/binding-linux-x64-gnu` (vitest), `lightningcss-linux-x64-gnu` + copy into `lightningcss/` (Next CSS), `@tailwindcss/oxide-linux-x64-gnu` (Tailwind), `@esbuild/linux-x64` (tsx scripts). Next fetches `@next/swc-linux-x64-gnu` into `~/.cache/next-swc` by itself. No package.json dependency changes; Windows-side tooling unaffected.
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

**Soli Deo Gloria — To God Alone Be the Glory.**
