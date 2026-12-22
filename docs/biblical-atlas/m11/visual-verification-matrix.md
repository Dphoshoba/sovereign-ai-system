# M11 visual verification matrix — /learn + /store prototypes (DRAFT surfaces)

Convention (governance): every cell is ⬜ OUTSTANDING until a real capture exists; captures are saved artifacts, never described from memory. Viewports: 390×844 (mobile), 768×1024 (tablet), 1440×900 (desktop). Theme: light-only Atlas design (dark theme never claimed — M10 acceptance discipline).

## /learn tree (editor session; draft banners expected everywhere)

| Surface | 390 | 768 | 1440 | Notes |
|---|---|---|---|---|
| /learn landing | ⬜ | ⬜ | ⬜ | hero, chapter grid, site pathways |
| /learn/master-timeline (ch01) | ⬜ | ⬜ | ⬜ | chapter chrome + illustrations |
| /learn/timeline | ⬜ | ⬜ | ⬜ | era filters, 19 movements |
| /learn/genealogies | ⬜ | ⬜ | ⬜ | |
| /learn/covenants | ⬜ | ⬜ | ⬜ | |
| /learn/explore + rod-of-his-strength | ⬜ | ⬜ | ⬜ | |
| /learn/gallery | ⬜ | ⬜ | ⬜ | thumbs + lightbox |
| /learn/search | ⬜ | ⬜ | ⬜ | input filter live results |
| /learn/pathways | ⬜ | ⬜ | ⬜ | checkbox → localStorage progress |

## Accessibility spot checks (automated assertions + manual pass)

| Check | Status |
|---|---|
| Single `<h1>` per surface, landmarks nav/main/footer present | ⬜ |
| Form controls labelled (search query/book, pathway checkboxes aria-label) | ⬜ |
| Focus-visible styles (.atlas-focus reused) | ⬜ |
| Status text not colour-only (draft banner is text) | ⬜ |
| aria-live on search count + pathway progress | ⬜ (implemented; capture pending) |

## /store prototype (editor session, isolated DB)

| Surface | 390 | 768 | 1440 | Notes |
|---|---|---|---|---|
| /store catalogue | ⬜ | ⬜ | ⬜ | 3 synthetic products + banner |
| /store/product/synthetic-teaching-ebook | ⬜ | ⬜ | ⬜ | checkout button + result panel |
| /store/library | ⬜ | ⬜ | ⬜ | entitlement row, sha256, revoked state |
| /store/admin | ⬜ | ⬜ | ⬜ | products, orders+refund sim, event audit |
