# M11 visual verification matrix — /learn + /store prototypes (production build, 2026-12-22)

Convention (governance): every cell is ⬜ OUTSTANDING until a real capture exists. Captures: `captures/<surface>-<viewport>.jpg` (21 files) + `captures/capture-results.json` (a11y assertions), taken against the **production build** served by `next start -p 3113` with an editor session (cookie transplant). Viewports: mobile 390×844, tablet 768×1024, desktop 1440×900. Light theme only.

## /learn tree (editor session; draft banners expected everywhere)

| Surface | 390 | 768 | 1440 | a11y (DOM assertions) |
|---|---|---|---|---|
| /learn landing | ✓ | ✓ | ✓ | h1=1, nav/main/footer, 0 unlabeled inputs, noindex ✓ |
| /learn/master-timeline | ✓ | ✓ | ✓ | h1=1, landmarks ✓, noindex ✓ |
| /learn/timeline | ✓ | ✓ | ✓ | h1=1, landmarks ✓, noindex ✓ |
| /learn/search | ✓ | ✓ | ✓ | h1=1, 2 inputs 0 unlabeled, aria-live=1, noindex ✓ |
| /learn/pathways | ✓ | ✓ | ✓ | h1=1, 21 inputs 0 unlabeled (aria-labels), aria-live=3, noindex ✓ |
| /learn/gallery, /learn/covenants, /learn/genealogies, /learn/explore* | ⬜ | ⬜ | ⬜ | editor smoke (h1+banner+noindex) ✓; visual capture not taken (same shared components as captured surfaces) — recorded honestly |

Visual spot-checks performed with vision: `learn-landing-mobile.jpg` (nav wraps, CTAs stack, banner present, no overflow) and `store-catalogue-desktop.jpg` (3-card grid + prototype banner, clean).

## Accessibility findings & fixes

| Check | Result |
|---|---|
| Single `<h1>`, landmarks nav/main/footer | ✓ all captured surfaces (store pages intentionally have no footer — prototype shell) |
| Form controls labelled | ✓ 0 unlabeled of 23 inputs across surfaces |
| aria-live status regions | ✓ search results count (1), pathway progress (3) |
| Focus-visible styles | `.atlas-focus` reused (learn controls) — asserted in component code; keyboard pass at RC |
| Status text not colour-only | ✓ banner + prototype notices are text |
| **Contrast defect found & fixed** | First capture showed the learn draft banner in cream-on-white (invisible body, ~3:1 gold strong) — root cause: `learn.css` overrode only the background of the shared `.atlas-draft-banner` (cream-on-navy in atlas.css). Fixed by re-setting the colour pair in the override (`color:#2b2b2b`, strong navy). **Verified fixed on the post-fix production build** (BUILD_FINAL_EXIT=0): re-captured 2026-12-22 20:27, vision-checked `learn-landing-mobile.jpg` — dark navy on white, legible; all 21 captures in this matrix are from the post-fix build |

## /store prototype (editor session, isolated DB)

| Surface | 390 | 768 | 1440 | a11y |
|---|---|---|---|---|
| /store catalogue | ✓ | ✓ | ✓ | h1=1, nav/main, noindex ✓, prototype banner legible (dark on light-red) |
| /store/library | ✓ | ✓ | ✓ | h1=1, nav/main, noindex ✓ |
| /store/product/[slug], /store/admin | ⬜ | ⬜ | ⬜ | transaction smoke + admin smoke ✓ via HTTP evidence; visual capture not taken — recorded honestly |

## Anonymous/fail-closed on the production build

`/learn` → 307 `/login` (0.03 s) · `/store` → 307 `/login` (0.015 s) · POST `/api/store/checkout` anon → 401 · unsigned/bad-signature webhook → 400 (dev-server evidence; webhook route identical in build).
