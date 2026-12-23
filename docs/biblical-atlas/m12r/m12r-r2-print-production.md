# M12R-R2 — Publication and print quality (derived editions; originals retained)

**Scope:** derived print-production files only. No filler inserted; no approved theological content altered (text verbatim from the in-app content modules via `scripts/atlas/dump_content.mts`). All originals and historical editions retained unchanged in `regenerated-collection/v1/`. Nothing ordered, listed or purchased.

## 1. Derived master manuscript print edition

`print/master-manuscript-print-edition-a4.pdf` — 26 pages, built by `scripts/atlas/m12r_build_print_edition.py` (regenerable evidence):

- **Canvas:** A4 trim 210×297 mm + 3 mm bleed on all outer edges → page box 216×303 mm (verified 216.0×303.0).
- **Safe margins:** 14 mm inside trim (17 mm from page-box edge); no text or folio inside the bleed.
- **Typography upgrades vs the v1 collection PDF:** DejaVu Serif body 11 pt justified with 5.7 mm leading (was sans 10 pt ragged); navy serif display headings 18/14 pt; grey italic-scale scripture references 9.5 pt set apart after each section; running head with gold rule; folios + derived-edition stamp in footer; title page with series line, title, subtitle, wordmark, SDG and status stamp; contents page with real page numbers (two-pass build + pypdf merge); "How to use this edition" front-matter note; chapter openings carry the approved illustration full content width (aspect preserved), foundational Scriptures line, then sections in registry order.
- **Page-space use:** sections flow continuously within chapters (no forced page-per-section); chapter and epilogue open on fresh pages; artwork sized to full measure.
- Vision-verified at 100 dpi: title page hierarchy clean; interior running head/folio/justified body/refs distinct; chapter artwork undistorted; margins safe.

## 2. A3 poster legibility optimisation

`print/posters-optimised/chapter-NN-optimised-a3.pdf` (10 posters): same navy/gold design re-typeset for printed-size readability — title 34 pt (was 30), subtitle 16 (was 14), scripture header 15 (was 13), scripture list 13 (was 11), section header 14 (was 12), section lines 13 (was 10.5), stamp 9 (was 7.5), leading increased throughout, artwork enlarged to 231 mm width. Vision-verified: all text legible at A3; no overlap/clipping; scripture refs now render in full (fixed ref-object serialisation).

## 3. Provider-specific print files (IngramSpark pilot)

| Item | Specification | Status |
|---|---|---|
| Interior file | PDF, single pages, 216×303 mm page box (A4+3 mm bleed), fonts embedded (fpdf2 embeds), 300 ppi source artwork | ✅ derived file ready |
| Colour | Source RGB; **PDF/X-1a:2001 / CMYK conversion = prepress step** | ⬜ no Ghostscript on this host — conversion at prepress or provider upload check |
| Ink/coverage | ≤240% total ink, rich black avoided in body | spec recorded; verify at prepress |
| Cover file | Separate PDF from Ingram template generator: width = back(210) + spine + front(210) + 2×bleed(6.375 mm spine-side per template); spine = pages × paper caliper (70 lb premium colour ≈ 0.1127 mm/pp → 24 pp ≈ 2.7 mm; **no spine text** <48 pp) | ⬜ official template download requires account login |
| Proof procedure | Upload → free eProof (3–5 bd) → approve → publisher-direct printed proof at print cost + shipping + handling; free sample books by email request; **do not enable distribution until proof accepted** | ✅ reconfirmed 2026-12-22 (official help articles) |
| AU specifics | Melbourne (Lightning Source) printing; **Australia adds 10% GST to printing and shipping on publisher-direct orders** (IngramSpark suggests dividing AU retail by 1.1) — new input for pricing review | ✅ reconfirmed 2026-12-22 |
| Handling fees | US publisher-direct: US$1.99/order (1–50 units); AU handling quoted at order time | ⬜ AU figure calculator-gated |

## 4. Retained originals

`regenerated-collection/v1/` (33 files, checksums pinned) untouched; historical editions and superseded artwork remain in the governed inventory. Derived editions live only under `docs/biblical-atlas/m12r/print/` and carry the PROPOSED/NOT-FOR-DISTRIBUTION stamp on every page.

Soli Deo Gloria.
