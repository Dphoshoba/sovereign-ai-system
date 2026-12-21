# Editor Preview Walkthrough — Authenticated Verification (EV-ATLAS-06R §7)

**Preview:** `http://localhost:3111` (dev server, atlas branch). **Never share or commit credentials; never enter them into chat.** Two passes: **(P1) authorised editor**, **(P2) authenticated non-editor**. Record evidence per step: screenshot file + date + identity in `visual-verification-matrix.md` cells. Viewports: mobile ≈390 px, tablet ≈768 px, desktop ≈1440 px (DevTools device toolbar); light + dark mode each.

## P1 — Editor pass (account with `canPublishAsEditor`)

### A. Landing & navigation (desktop first, then mobile/tablet)
1. `/login` → sign in → `/biblical-atlas` renders (gold-on-navy, no overflow at any viewport).
2. Nav reaches: landing, 10 chapters, timeline, genealogies, covenants, explore hub, gallery, resources.

### B. Ten chapter pages `/biblical-atlas/<slug>` (slugs: master-timeline, promised-seed, covenants-of-god, the-blood, priesthood, dwelling-of-god, salvation, kingdom-of-god, paradise-restored, jesus-christ-the-centre)
Per chapter: draft banner visible ("Draft — not publicly available" text, not colour alone) · teaching sections readable · Scripture refs render KJV + BibleGateway links open · illustrations load via protected route with alt text · focus visible on keyboard tab-through · light/dark contrast OK.

### C. Explorers
3. `/biblical-atlas/timeline` — era filters, event anchors from chapters resolve.
4. `/biblical-atlas/genealogies` — both lists + milestones; collision flags shown; search works.
5. `/biblical-atlas/covenants` — comparison table; Eden context labelled.
6. `/biblical-atlas/explore` hub → each of the six themes (`/explore/<id>`): classification badges visible; provision sets render.
7. `/biblical-atlas/explore/rod-of-his-strength` — synthesis labels visible on rod↔Spirit entries; Spirit-as-Person wording; no coercion/immunity language.

### D. Gallery & resources
8. `/biblical-atlas/gallery` — grid (thumbs ≤84 KB), chapter/theme filters, open lightbox: arrow keys prev/next, Esc closes, focus trapped; captions typeset beside image; editorial status text badges.
9. `/biblical-atlas/resources` — category/chapter filters + search; every card shows availability state; missing items show honest `missing` text.

### E. **Authorised download through the corrected resolver (mandatory — the Phase-06 seam fix)**
10. On `/biblical-atlas/resources`, click the download for **Companion workbook (PDF)** (`res-workbook-pdf`). Browser receives `From_Creation_to_Eternity_Workbook.pdf`; response headers include `Content-Disposition` attachment + `Cache-Control: private, no-store` (DevTools → Network).
11. **Checksum proof** (WSL):
    ```bash
    sha256sum ~/Downloads/From_Creation_to_Eternity_Workbook.pdf
    # must equal the registered value in docs/biblical-atlas/resource-inventory.md
    # (workbook-pdf: fba5f47cb7e30863…)
    ```
12. Repeat once per format family: docx (`res-master-docx` → `aa2a5eda…`), pptx (`res-master-pptx` → `286c2d91…`), zip (`res-ten-posters-zip` → `a1982f14…`). Open each file (renders/extracts cleanly).
13. Artwork: open a plate in the gallery lightbox (bytes stream via `/api/biblical-atlas/artwork/<file>`); confirm no direct static URL is ever used.

## P2 — Non-editor pass (authenticated, no publish right)

14. Sign in as a non-editor account → visit EVERY route in A–D directly by URL → each must redirect to `/login` (or the platform's unauthorised route) — record the actual behaviour.
15. Direct endpoint hits while non-editor: `/api/biblical-atlas/resources/res-workbook-pdf` and `/api/biblical-atlas/artwork/image12.jpg` → must NOT return bytes (401/403/404 — record which).
16. Sign out → same two endpoints + two atlas pages → 307/404 as already probe-verified (regression sanity).

## Completion rule

Tick matrix cells ONLY with the saved screenshot/evidence path beside them. Any FAIL → record in `release-blockers.md` against B4 with the exact route/viewport/mode. Do not infer visual success from the automated markup tests.
