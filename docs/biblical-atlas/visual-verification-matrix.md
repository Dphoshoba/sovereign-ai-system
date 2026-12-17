# Biblical Atlas — Visual Verification Matrix (Phases 01–06)

**Status legend:** ✅ verified with recorded evidence · ⬜ OUTSTANDING — no evidence exists, not claimed.
**Rule (EV-ATLAS-04 §14):** screenshots are never marked complete without actual evidence. Browser automation proved unstable (daemon IPC failures) and no editor credentials are available to the agent; therefore **every authenticated visual check below is outstanding** and a reproducible manual procedure follows. **EV-ATLAS-06 V4-04 makes completing this matrix release-blocking (B4 in `release-blockers.md`).** Phase 06 added no new surfaces — gallery and resources rows below are the final additions.

## Evidence matrix

| Surface (route) | Desktop light | Desktop dark | Tablet light | Mobile light | Contrast pairs | Keyboard/focus | No h-overflow mobile |
|---|---|---|---|---|---|---|---|
| `/biblical-atlas` (landing, cards, editorial note, epilogue) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit (theme.ts, 4 pairs ≥ AA; gold-on-cream banned) | ⬜ | ⬜ |
| `/biblical-atlas/[slug]` (chapter experience; check ch05 plate + ch01 progression) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/timeline` (era filters, disclosure cards) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/genealogies` (tabs, search, comparison, detail panel) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/covenants` (Eden panel, comparison table, 5 cards, four provisions) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/explore` (hub, 6 theme cards + epilogue card) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/explore/blood` | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/explore/priesthood` (incl. anchor-within-veil diagram) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/explore/dwelling` | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/explore/salvation` | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/explore/kingdom` | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/explore/paradise` | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/explore/rod-of-his-strength` (epilogue + 5-zone diagram) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/gallery` (grid, filter, lightbox dialog, prev/next, arrow keys, Esc) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| `/biblical-atlas/resources` (7 sections, filters, search, download controls) | ⬜ | ⬜ | ⬜ | ⬜ | ✅ unit | ⬜ | ⬜ |
| Resource downloads (editor-authenticated fetch + Content-Disposition; anonymous uniform 404) | ⬜ authenticated | — | — | — | — | — | — |
| Artwork route (plate renders inside chapter for editor; 404 anonymous) | ⬜ | ⬜ | — | — | — | — | — |
| Anonymous redirects (all atlas routes → `/login`) | ✅ curl probes, Phases 01–04 | — | — | — | — | — | — |

Non-visual evidence already recorded: WCAG AA contrast pairs asserted by unit test (cream/navy 15.9:1, white/navy 17.5:1, gold/navy 8.3:1, dark/cream 16.8:1; gold-on-cream ≈2:1 pinned as banned); accessible markup asserted by `renderToStaticMarkup` tests (landmarks, `aria-pressed`, `role=tablist/tab/tabpanel`, labelled search, `<details>/<summary>`, `<ol>` progressions, table caption/`scope`, text badges for every status/classification); anchor-inside-veil asserted structurally.

## Reproducible manual verification procedure

Prereqs: WSL, repo worktree `C:\Users\David\echoes-visions-nextjs-cta-ev-atlas-01`, an editor/Director login for the platform.

1. **Start the preview server** (WSL): `cd /mnt/c/Users/David/echoes-visions-nextjs-cta-ev-atlas-01 && PORT=3111 npm run dev` — wait for `✓ Ready`. (Windows-installed node_modules on WSL needs the documented Linux bindings: rolldown, lightningcss, oxide, esbuild, sharp — see README "WSL native-dependency workaround"; `npm run build`/`dev` on the Windows side needs none of this.)
2. **Log in** at `http://localhost:3111/login` with editor credentials (agent never handles these).
3. **Walk each matrix row** at four viewports — Chrome DevTools (F12) → device toolbar: Desktop 1440×900, Tablet 834×1112, Mobile 390×844, Mobile-S 360×640.
4. **Light/dark:** DevTools → Rendering → "Emulate CSS prefers-color-scheme: dark" (and light). Atlas surfaces are theme-independent by design (explicit navy/cream/gold pairings); verify readability in both and that no OS-theme bleed creates gold-on-cream anywhere.
5. **Per page check:** no horizontal scrollbar at mobile widths (`document.documentElement.scrollWidth <= innerWidth` in console); Tab through all controls — visible gold focus ring everywhere; expand every `<details>`; table headers readable; badges legible; plate image loads on ch02–ch10 (authenticated) with caption + state badge.
6. **Theme-specific:** timeline era filters update counts; genealogy search filters, tabs switch, comparison shows the 14-pair shared table + collision warnings; priesthood & epilogue diagrams show the anchor **inside** the "Within the veil" zone; covenants page shows the five-card comparison table and the four provisions; gallery: filter by chapter, open the lightbox (focus trapped), Tab through prev/next/close, arrow keys step plates, Esc closes, only thumbnails load in the grid (DevTools network: no `image*.png/jpg` full-size requests until a dialog opens); resources: category/chapter filters + search narrow the seven sections, every download click authenticates and saves with the correct filename/extension, missing items show honest notes and no link.
7. **Anonymous re-check** (incognito, logged out): every atlas URL → 307 to `/login`; `GET /api/biblical-atlas/artwork/image12.jpg` → 404.
8. **Record evidence:** save screenshots into `docs/biblical-atlas/evidence/` (gitignored until a phase explicitly commits them), update the matrix cells above with ✅ + filename, and note the verifier identity and date.

**Do not mark any cell ✅ without a saved artifact.** This matrix is the single consolidated carry-forward for Phases 01–04 (EV-ATLAS-04 §14); EV-ATLAS-05+ extends it rather than restating it.
