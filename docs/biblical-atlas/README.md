# Biblical Atlas — Programme Record

**Programme:** Echoes & Visions Interactive Biblical Atlas — *From Creation to Eternity*
**Author:** David George · **Engineering:** Hermes Agent
**Cumulative record — every phase appends here; later phases must not repeat completed work.**

---

## Phase status

| Phase | Scope | Status |
|---|---|---|
| EV-ATLAS-01 | Foundation and content architecture | **Complete** (see `acceptance-report.md`) |
| EV-ATLAS-02 | Import the ten teaching chapters from the master manuscript | Not started — requires manuscript supply |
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

**Soli Deo Gloria — To God Alone Be the Glory.**
