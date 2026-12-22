# M11-05 — Print-on-Demand Provider Comparison (PROPOSALS ONLY)

**Programme:** Echoes & Visions — *From Creation to Eternity* Biblical Teaching Atlas
**Milestone:** M11-05 (Education, Publishing and Distribution Readiness)
**Author:** Hermes Agent (delegated child A) · **For:** David George
**Status:** RESEARCH + PROPOSALS ONLY. Nothing here is an active offer, listing, purchase, or provider contact. No proofs ordered, no ISBNs purchased, no charges incurred. All pricing/licence terms below are **proposals requiring owner approval**.
**Research retrieval date:** all web sources retrieved **22 December 2026** (ACDT). Provider figures change; re-verify against the cited official pages before any money decision.
**Convention:** every factual claim carries its official source URL + retrieval date. Where a figure is not officially published in static form, it is marked **⬜ NOT PUBLISHED** — no silent estimates. Australian/British English throughout; Scripture quotations in the collection remain KJV, exact wording preserved.

---

## 1. Scope and method

Phase 3 of `docs/biblical-atlas/m10b-public-launch-roadmap.md` requires a POD provider decision that depends on paper sizes for **A3 posters vs book formats** (roadmap note: "KDP excludes A3"). This document:

1. Profiles five providers against the nine required dimensions — **Amazon KDP, IngramSpark, Lulu** (as directed) plus **Gelato** and **Blurb** as the two identified additional international providers with Australian relevance (Gelato: Australian local production hub + A3/A2/A1/A0 posters + official REST API; Blurb: book-specialist colour quality + official API + retail distribution via Ingram/Amazon).
2. Provides a comparison table and a recommendation matrix by product type.
3. Provides a publication-ready specification section keyed to our actual assets in the approved 33-file collection `docs/biblical-atlas/regenerated-collection/v1/` (per its `MANIFEST.json` and `digital-atlas-verification.md`; programme record `docs/biblical-atlas/README.md`).

Sources are official provider domains only: `kdp.amazon.com`, `ingramspark.com` / `help.ingramspark.com`, `lulu.com` / `help.lulu.com` / `developers.lulu.com` / `api.lulu.com` / `assets.lulu.com`, `gelato.com` / `support.gelato.com` / `dashboard.gelato.com`, `blurb.com`, plus `myidentifiers.com.au` / `bowker.com` (Thorpe-Bowker, the official Australian ISBN agency) for the ISBN section. A handful of official help pages resisted direct fetch (bot protection); for those, the official page content was captured via search-engine extraction of the same URL on the same date, and is cited as such.

---

## 2. Our print-relevant assets (verified facts, not assumptions)

From `MANIFEST.json` (33 files, checksummed) and direct PDF geometry measurement of the collection (MediaBox inspection, 22 December 2026):

| Asset (v1 collection) | Format | Page size (measured) | Pages | Print relevance |
|---|---|---|---|---|
| `master-manuscript-revised-v1.pdf` / `.docx` | Manuscript | **A4** 210×297 mm | **24** | Candidate full-colour teaching book |
| `teaching-workbook-revised-v1.pdf` / `.docx` | Workbook | **A4** 210×297 mm | **11** | Candidate full-colour workbook (page count below several providers' minimums — §6.2) |
| `posters/chapter-01…10-*.pdf` (10 files) | Poster collection | **A3** 297×420 mm | 1 each | Candidate A3 poster collection |
| `epilogue-cinematic-poster-v1.pdf` | Poster | **A3** 297×420 mm | 1 | Epilogue ("Rod of His Strength") poster |
| `epilogue-teaching-manuscript-v1.docx`, `epilogue-companion-study-v1.docx` | Manuscript/study | — | — | Epilogue + companion (Rod of His Strength / Ark of Salvation material); print candidates only after CUP permission outcome (roadmap Phase 0) |
| `master-presentation-revised-v1.pptx` (113 slides), `presentations/chapter-01…10-*.pptx`, `epilogue-presentation-v1.pptx` | Decks | — | — | **Not POD-printable as books without redesign**; excluded from this comparison (digital products) |
| `scripture-index-v1.pdf/.md/.json`, `digital-atlas-verification.md`, `master-collection-v1.zip` | Reference | — | — | Not print products |

All book/poster PDFs currently have **no bleed** (MediaBox = exact trim size) and are RGB-oriented exports of the DOCX/PPTX pipeline. Every provider below requires bleed and CMYK-aware exports — exact deltas per format in §6.

---

## 3. Provider profiles

### 3.1 Amazon KDP (kdp.amazon.com)

- **Book/workbook suitability.** Paperback and hardcover POD for trade books. Trim sizes 4″×6″ to 8.5″×11″; custom paperback trim allowed within width 4–8.5″, height 6–11.69″. A4 (8.27″×11.69″) is a supported large trim (premium colour 24–780 pages). **No poster/large-format product at all — A3 impossible** (confirms roadmap note). Minimum page count 24 (paperback); hardcover 75–550 pages, five trim sizes only.
  Sources: https://kdp.amazon.com/en_US/help/topic/G201834180 · https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6 · https://kdp.amazon.com/help/topic/GAVW3FZZAKA2KY3B (retrieved 2026-12-22)
- **Full-colour quality options.** Paperback: **premium colour** (toner-based, image-heavy books; 60–71 lb / 88–105 gsm white paper; 435 ppi effective) or **standard colour** (inkjet, lighter paper; 72-page minimum; **not available for A4 trim** and **not sold on Amazon.com.au**). Hardcover: premium colour only. Colour interiors print on white paper only. Covers: 80 lb (220 gsm) gloss or matte.
  Source: https://kdp.amazon.com/en_US/help/topic/GX56BFPW4BKNPGFW (retrieved 2026-12-22)
- **Paper & binding.** Black ink on white/cream/groundwood; colour on white (weights above). Perfect-bound paperback; case-laminate hardcover. No coil, no saddle-stitch, no A3/large-format posters.
  Source: https://kdp.amazon.com/en_US/help/topic/G201834180 (retrieved 2026-12-22)
- **Printing costs (official rates, Amazon.com.au marketplace).** Formula: fixed cost + (page count × per-page cost).
  - Premium colour paperback, 24–40 pp: **AUD 5.82 fixed (regular trim) / AUD 6.42 (large trim, incl. A4)**, no per-page charge.
  - Premium colour paperback, 42–828 pp: **AUD 2.42 + AUD 0.085/page (regular trim); AUD 2.42 + AUD 0.100/page (large trim)**.
  - Black ink, 24–108 pp (AU): AUD 4.74 (regular) / 5.28 (large) fixed; 110+ pp: AUD 2.42 + 0.022/0.027 per page.
  - Official worked example (same page): 50-page premium-colour large-trim paperback sold in Australia = 2.42 + 50×0.10 = **AUD 7.42**.
  - Standard colour: no Amazon.com.au rows published (not offered on that marketplace).
  - Hardcover: **no AUD rates published** — hardcover cost table lists only Amazon.com, .co.uk, .de/.es/.fr/.it/.nl/.ie/.com.be, .pl, .se (i.e. hardcover is not sold via the Australian marketplace).
  Sources: https://kdp.amazon.com/en_US/help/topic/G201834340 · https://kdp.amazon.com/help/topic/GHT976ZKSKUXBB6H (retrieved 2026-12-22). Calculator: https://kdp.amazon.com/royalty-calculator
- **Distribution coverage.** Amazon marketplaces incl. **Amazon.com.au (paperback only)**, Amazon.co.uk, Amazon.com (+ CA, JP, DE/FR/IT/ES/NL/IE/BE, PL, SE). Optional **Expanded Distribution** (paperbacks only, not hardcover) at 40% royalty reaches additional retailers/wholesalers.
  Sources: https://kdp.amazon.com/en_US/help/topic/G201834340 · https://kdp.amazon.com/en_US/help/topic/GQTT4W3T5AYK7L45 (retrieved 2026-12-22)
- **Royalties & fees.** No setup or listing fees. Paperback/hardcover royalty = (50% or 60% × list price) − printing cost; the 60% rate applies on Amazon.com.au at list ≥ AUD 13.99 (≤ AUD 13.98 → 50%). Maximum AU list price AUD 350. Expanded Distribution: 40%.
  Sources: https://kdp.amazon.com/en_US/help/topic/G201834330 · https://kdp.amazon.com/en_US/help/topic/G8BKPU9AGVZSF9QF (retrieved 2026-12-22)
- **ISBN.** Free KDP ISBN (registered with Bowker; imprint fixed as "Independently published"; usable only on KDP; low-content books ineligible) **or** own ISBN (imprint must match agency registration).
  Source: https://kdp.amazon.com/en_US/help/topic/GTJ8LBXL6Z4WV5QX (retrieved 2026-12-22)
- **Proof copies.** Proof copies from Draft status: max 5 per order, "Not for Resale" watermark cover, no ISBN barcode, charged at **printing cost + shipping/taxes** (author price = print cost × copies). Author copies once Live: max 999, at print cost, resale permitted.
  Sources: https://kdp.amazon.com/en_US/help/topic/G202131440 · https://kdp.amazon.com/help/topic/GVEG4YA9G2T7N6DR (retrieved 2026-12-22)
- **API/integration & fulfilment.** **⬜ NOT PUBLISHED** — no public print-ordering API is published on kdp.amazon.com; KDP fulfilment is via Amazon listings (and Expanded Distribution) only. No official mechanism was found for routing our own storefront orders to KDP programmatically (searched 2026-12-22).
- **File requirements (verified).** Interior PDF required when bleed used; all fonts embedded; images ≥300 dpi (≤600 recommended); minimum font 7 pt; bleed 0.125″ (3.2 mm) — PDF page size = trim + 0.125″ wider and + 0.25″ higher; margins by page count (24–150 pp: 0.375″ inside / 0.25″ outside); colour-book spine = page count × 0.0596 mm; spine text only above 79 pages; cover = single full-wrap PDF sized by the official cover calculator/templates; no crop marks, flattened transparency, ≤650 MB.
  Sources: https://kdp.amazon.com/en_US/help/topic/G201857950 · https://kdp.amazon.com/cover-calculator (retrieved 2026-12-22). KDP publishes **no PDF/X requirement** (plain PDF per its guidelines).

### 3.2 IngramSpark (ingramspark.com)

- **Book/workbook suitability.** Trade paperback + hardcover (case laminate, with/without jacket). Trim sizes 4″×6″ up to 8.5″×11.688″; **A4 (8.268″×11.693″ / 210×297 mm) explicitly in the trim matrix** for colour paperbacks and hardcovers; custom paperback trim within the matrix. Page counts: perfect-bound 18–900 (paperback, colour 70 lb) / 18–1200 (standard colour 50 lb); **saddle-stitch available for premium-colour paperbacks of 4–48 pages** (fits our 11-page workbook as-is). No posters/large-format — **A3 not offered**.
  Sources: https://help.ingramspark.com/hc/en-us/articles/5341425168013 · https://help.ingramspark.com/hc/en-us/articles/360010523112-Trim-Sizes (content captured via search extraction of the official page, 2026-12-22; direct fetch blocked by bot protection) · https://help.ingramspark.com/hc/en-us/articles/360036220452 (search extraction, 2026-12-22) · File Creation Guide https://www.ingramspark.com/hubfs/downloads/file-creation-guide.pdf (retrieved 2026-12-22)
- **Full-colour quality options.** Four colour interiors: **Standard colour** (50 lb/74 gsm or 70 lb/104 gsm white), **Premium colour** (70 lb, "our best color quality" historically), **Ultra-Premium colour** (70 lb, top tier; also landscape paperback/hardcover), 175 lpi, CMYK, 240% max total ink. Covers gloss or matte lamination at no extra cost; duplex (inside-cover) printing available on select trims (AUD 0.35/cover surcharge).
  Sources: https://help.ingramspark.com/hc/en-us/articles/5281151762445 (search extraction, 2026-12-22) · File Creation Guide (above) · Rate Card 2026 (below)
- **Printing costs (official 2026 rate card, AUD columns, effective 1 Feb 2026).** Formula: per-cover + (per-page × pages). Selected AUD rows (paperback/hardcover, white paper):
  - Large (≥6.15″ wide — includes A4) paperback **Premium colour 70 lb**: **AUD 2.57 + 0.1127/page** → our 24-page manuscript ≈ AUD 5.27.
  - Large paperback **Standard colour 70 lb**: AUD 2.57 + 0.0638/page; 50 lb: AUD 2.57 + 0.0586/page.
  - Large paperback **Ultra-Premium colour**: AUD 2.57 + 0.1502/page; landscape ultra-premium (18–400 pp): AUD 3.64 + 0.1952/page.
  - Large paperback B&W 50 lb: AUD 2.50 + 0.0351/page.
  - Small (≈6×9) hardcover Premium colour: AUD 9.63 + 0.0604/page; with jacket: AUD 12.03 + 0.0604/page. Large hardcover Premium colour: AUD 9.63 + 0.1170/page; Ultra-Premium large hardcover: AUD 9.63 + 0.1559/page.
  - Saddle-stitch per-unit rates: **⬜ NOT PUBLISHED** in the extracted rate-card rows — use the official Print & Shipping Calculator (account login): https://myaccount.ingramspark.com/Portal/Tools/ShippingCalculator
  - Quantity discounts on publisher-direct orders: 0% (1–99) to 35% (10,000+). Publisher-direct order handling fee "calculated at time of order"; rush service +30% print surcharge; annual price increases capped at 5%.
  Source: https://www.ingramspark.com/hubfs/Rate%20Card_IngramSpark_2026.pdf (official rate card, effective 1 February 2026; retrieved 2026-12-22)
- **Fees & royalties.** Account, title setup and file revisions **free** (revision fee removed from 1 Feb 2026). **Global distribution fee: 1.875% of local list price** per distributed sale. Ebooks: 85% of net revenue; ebook conversion USD 0.60/page. Publisher compensation on wholesale sales = list price − retailer/wholesale discount (publisher-set 40–55%; 48–55% suggested for UK/Europe/Australia) − print cost; no costs billed on wholesale orders. File-copies admin AUD 25/title (limited 5/yr).
  Sources: https://www.ingramspark.com/pricing (retrieved 2026-12-22) · Rate Card 2026 (above) · https://help.ingramspark.com/hc/en-us/articles/5281059609101 (search extraction, 2026-12-22)
- **Distribution coverage (strongest for Australia).** Ingram's global network: 40,000+ retailers/libraries/schools in 200+ countries (rate card: "over 45,000"), incl. Amazon, Barnes & Noble, Waterstones, Bertrams, Gardners, Foyles. **Australia & NZ retail partners named: Rainbow Book Agencies, The Nile, James Bennett, ALS, Peter Pal, University Co-operative Bookshop.** **Ingram Content Group Australia (ICGAUS) prints POD titles at the Melbourne, Australia facility** and wholesales to AU/NZ plus seven Asian markets; adding Australia market pricing activates this. UK/US markets served by Ingram's UK/US plants.
  Sources: https://help.ingramspark.com/hc/en-us/articles/360005040332 (search extraction, 2026-12-22) · https://help.ingramspark.com/hc/en-us/articles/5338730802957-Wholesale-Distribution-to-Asia-Pacific-Region (search extraction, 2026-12-22) · https://help.ingramspark.com/hc/en-us/articles/5281068123789-About-IngramSpark (search extraction, 2026-12-22)
- **ISBN.** Free IngramSpark ISBN **only for US-located publishers** (imprint shown as "Indy Pub"; title must enter wholesale distribution; non-transferable; unusable on other platforms). Own-ISBN purchase via IngramSpark USD 85 (US). **For an Australia-based publisher: own ISBN required in practice — official Australian agency is Thorpe-Bowker** (see §5).
  Sources: https://help.ingramspark.com/hc/en-us/articles/5281052563725 · https://help.ingramspark.com/hc/en-us/articles/208999486 (search extractions, 2026-12-22)
- **Proof copies.** Free **eProof** after file processing (3–5 business days typical). Free **sample books** of paper/binding options on email request to support (no cost; not necessarily your exact trim). Physical proof of your own title = publisher-direct order at print cost + shipping + handling (rate card: handling "calculated at time of order"; economy 3–5 business days print for paperbacks).
  Sources: https://help.ingramspark.com/hc/en-us/articles/5281151762445 (search extraction, 2026-12-22) · User Guide https://www.ingramspark.com/hubfs/downloads/user-guide.pdf (retrieved 2026-12-22)
- **API/integration & fulfilment.** **⬜ NOT PUBLISHED** — no self-serve print-ordering API is published on ingramspark.com/help.ingramspark.com for publishers (verified by site searches, 2026-12-22). Third-party services automate the IngramSpark web UI via browser workflows and state explicitly they are *not* official Ingram APIs (e.g. https://demondms.com/ingram/faq — third-party, noted for completeness, not recommended). Phase-3 order routing to IngramSpark would be manual (publisher-direct orders) initially, as the roadmap already allows ("or manual fulfilment initially").
- **File requirements (verified, File Creation Guide).** Interior/cover: **PDF/X-1a:2001 or PDF/X-3:2002**; 300 ppi; CMYK (RGB and spot/Pantone converted to CMYK — publisher accepts conversion risk); ≤240% total ink; bleed 0.125″/3 mm on three trim edges (not gutter); A4 with bleed = 213×303 mm page size (guide's chart); margins ≥0.5″/13 mm recommended (cover safety 0.25″/6 mm); **all fonts embedded**; no crop/registration marks; single pages, no spreads; upload ≤1.5 GB; spine: **no spine text below 48 pages**; cover templates per ISBN/trim/page-count from IngramSpark's template generator.

### 3.3 Lulu (lulu.com)

- **Book/workbook suitability.** Widest binding range of the three book platforms: **perfect-bound paperback (32–800 pp), coil bound, saddle stitch, hardcover (case wrap; linen wrap with foil stamp; hardcover min 24 pp)**. Book sizes "from large Letter and **A4** to the smallest pocket-sized books"; explicitly markets **workbooks/educational books in coil bound, paperback or hardcover**. No poster product — **A3 not offered**.
  Sources: https://www.lulu.com/products · https://help.lulu.com/en/support/solutions/articles/64000255486-how-to-create-a-print-book (retrieved 2026-12-22) · https://assets.lulu.com/media/guides/en/lulu-book-creation-guide.pdf (retrieved 2026-12-22)
- **Full-colour quality options.** Interior ink: Standard B&W, Premium B&W, **Standard Color, Premium Color** ("best color printing on every page with rich colors and heavy ink coverage"); covers always printed Premium Color. Paper: 60# uncoated white/cream, **80# coated white** (recommended with Premium Color to prevent show-through), 100# coated (calendars). Gloss/matte cover finish. Honest caveat published by Lulu: global print-partner network uses different presses, so colour can vary slightly between orders (not a defect).
  Sources: https://www.lulu.com/products · https://help.lulu.com/en/support/solutions/articles/64000255474-printing-the-basics (search extraction, 2026-12-22)
- **Printing costs.** Official **Pricing Calculator** (https://www.lulu.com/pricing) is the published source; it computes live per-unit cost by size/pages/binding/ink/paper/destination and generates templates + POD package SKU. **Static per-specification rate tables: ⬜ NOT PUBLISHED** (calculator is JS-driven; figures require interactive use, which would mean creating an account — outside this task's hard rules). Officially published "starting at" reference points: A5 paperback standard B&W from **USD 2.55**; 6×9 paperback B&W from **USD 4.11**; US Letter hardcover standard colour 80# from **USD 11.43**.
  Source: https://www.lulu.com/create/print-books (retrieved 2026-12-22)
- **Fees & royalties.** No setup/monthly fees. **Lulu Bookstore sales: 80% of gross profit to creator** (gross profit = retail − print cost; Lulu share 20%). **Retail Distribution: distribution fee 50% of retail, then remaining gross profit split 80/20 creator/Lulu; list price must be ≥ 2× print cost.** **Lulu Direct / Print API: keep 100%** — you pay manufacturing + shipping + fulfilment fee per order and keep the customer's payment. Ebooks 90/10.
  Sources: https://help.lulu.com/en/support/solutions/articles/64000262744-creator-revenue-guide · https://www.lulu.com/sell/sell-on-lulu · https://assets.lulu.com/media/guides/en/lulu-direct-integration-guide.pdf (retrieved 2026-12-22)
- **Distribution coverage.** Lulu Bookstore (global consumer); **Retail Distribution to Amazon, Ingram and "over 40,000 online retailers and libraries"**; Lulu Direct/Print API for our own storefront. **Print facilities include Australia** (also France, India, UK, Canada, US) with orders routed to the printer nearest the destination; production 3–5 business days; ships globally.
  Sources: https://www.lulu.com/sell/sell-on-lulu · https://help.lulu.com/en/support/solutions/articles/64000255307-shipping-the-basics (retrieved 2026-12-22)
- **ISBN.** Not required for Lulu Bookstore-only sales; **required for Retail Distribution**; Lulu provides free ISBNs for published titles (imprint "Lulu Press" when using Lulu's free ISBN — own ISBN recommended for imprint control).
  Sources: https://help.lulu.com/en/support/solutions/articles/64000255486 (retrieved 2026-12-22) · https://blog.lulu.com/simple-self-publishing/ (official Lulu blog: "access to free ISBNs", retrieved 2026-12-22)
- **Proof copies.** No separately-priced "proof" product: order copies from My Projects at **author price = manufacturing cost** (personal-printing pathway needs no ISBN/tax forms); retail-listed copies bought via the public bookstore cost full list.
  Source: https://help.lulu.com/en/support/solutions/articles/64000255486 (retrieved 2026-12-22)
- **API/integration & fulfilment (strongest book API of the five).** Official **Lulu Print API** (https://developers.lulu.com/ · spec https://api.lulu.com/api-docs/openapi-specs/openapi_public.yml): RESTful JSON, OpenID Connect auth, **production + free sandbox**, live cost-calculation endpoint, interior/cover **file-validation endpoints** (catches non-embedded fonts etc. before ordering), cover-dimension endpoint, print-job lifecycle + tracking webhooks, `pod_package_id` SKU system covering every trim/ink/binding/paper combination, **no API fees — pay only per print job + shipping + fulfilment fee**. Also **Lulu Direct** apps for Shopify/WooCommerce/Wix (white-label packaging, keep 100%). This maps directly onto roadmap Phase 3 item 3 (orders → POD API fulfilment).
  Sources: as above + https://assets.lulu.com/media/guides/en/lulu-api-getting-started-guide.pdf (retrieved 2026-12-22)
- **File requirements (verified, Book Creation Guide).** Interior: single-page PDF sized to trim (+bleed where used); images **300 PPI minimum, 600 PPI maximum**; **all fonts embedded**; transparency flattened; bleed 0.125″/3.175 mm; safety margin ≥0.5″/12.7 mm; no trim/crop marks; RGB or CMYK accepted (modern presses convert). Cover: separate PDF; spine width for paperbacks = **(pages ÷ 17.48) + 1.524 mm**; hardcover spine from published table (24–84 pp → 6 mm fixed); coil/saddle-stitch need no spine calc; custom cover templates generated by the Pricing Calculator.

### 3.4 Gelato (gelato.com) — identified additional provider (posters/large format)

- **Suitability.** Global POD network: **250+ print partners in 32 countries; ~90% of orders produced locally, ~90% delivered within 5 days**; dedicated **Australian local production** ("Print on Demand Australia — local printing", produce locally/ship globally). Product range: posters, framed posters, canvas, fine-art giclée, cards, calendars, apparel, photo books/notebooks — **not a bookstore-distribution book publisher; no ISBN service; no trade-book wholesale**. Its role in our family: **the A3 poster collection** (and any large-format derivative), which no book POD provider can print.
  Sources: https://www.gelato.com/ · https://www.gelato.com/print-on-demand/australia (retrieved 2026-12-22)
- **Full-colour quality options (posters).** Five paper types: Classic matte 170 gsm, **Premium matte 200 gsm**, **Archival (museum-quality) matte 250 gsm** (acid-free, no optical brighteners), Classic semi-glossy 170 gsm, Premium semi-glossy 200 gsm; plus 12-ink giclée fine-art paper. Print technology by size: HP Indigo digital (175 lpi) below A3; Canon Colorado wide-format inkjet (720–1,200 dpi dither, 6+ inks, wider gamut) above B2; A3–B2 either, depending on local hub. Frames (wood/metal) and poster hangers available.
  Sources: https://support.gelato.com/en/articles/8996200 · https://support.gelato.com/en/articles/9587689 · https://support.gelato.com/en/articles/8996283 (search extractions, 2026-12-22) · https://www.gelato.com/au/custom-posters (search extraction, 2026-12-22; direct fetch bot-blocked)
- **Sizes — A3 confirmed.** 30+ poster formats including **A4, A3 (29.7×42 cm), A2, A1, A0 (84.1×118.9 cm)**, 30×40, 50×70, 70×100 cm etc. Poster+hanger line includes A3. (Framed-poster size list runs A4 then 28×43 cm+; A3 sits in the unframed/hanger lines.)
  Source: https://support.gelato.com/en/articles/9820203 (official size/shipping-profile table, search extraction 2026-12-22)
- **Costs.** Business model published: **free to start, no setup fees, no commission — you pay product base price + shipping per order**; optional **Gelato+** subscription: USD 29.99/month or 19.99/month billed annually — **AUD A$45.99/month or A$29.99/month annual (A$359.99/yr)** — with up to 33% product discounts and branded labels/packaging inserts for posters; Platinum custom tier. **Per-unit poster base prices: ⬜ NOT PUBLISHED** without an account (dashboard product catalogue; interactive quote/order API).
  Sources: https://www.gelato.com/pricing · https://www.gelato.com/subscription-plans · https://support.gelato.com/en/articles/8996313 (search extraction, 2026-12-22)
- **Distribution coverage.** Direct-to-consumer fulfilment only (our storefront/Etsy/Shopify/Amazon store connections) with local production in 32 countries incl. Australia, UK, US — no bookstore/wholesale channel, no ISBN listings.
  Source: https://www.gelato.com/print-on-demand/australia (retrieved 2026-12-22)
- **Royalties & fees.** No royalty model — we set retail, keep margin after base cost + shipping (no commission). Sales channels we control.
  Source: https://www.gelato.com/pricing (retrieved 2026-12-22)
- **ISBN.** N/A for posters (not books); no ISBN service published.
- **Proof copies.** No free proof programme published; order samples like any product (site advertises "order a sample… first order 30% off" promotions — promotional terms vary). **⬜ NOT PUBLISHED** as a formal proof procedure.
  Source: https://www.gelato.com/au/custom-posters (search extraction, 2026-12-22)
- **API/integration (official, production-grade).** REST API (`https://order.gelatoapis.com`, X-API-KEY auth): quotes, order create/patch, product catalogue, order status, webhooks; **sandbox with automatically-cancelled test orders**; **AUD supported in the order currency list**; accepts PDF (PDF/X recommended: **PDF/X-1a:2003 or PDF/X-4**), PNG, TIFF, SVG, JPEG; fit/fill controls per print file. Shopify/Etsy/WooCommerce/Amazon/TikTok integrations + Order Desk.
  Sources: https://dashboard.gelato.com/docs/ · https://dashboard.gelato.com/docs/orders/v4/create/ · https://support.gelato.com/en/articles/8996572 (search extractions, 2026-12-22)
- **File requirements (verified).** Poster PDF must include bleed — official example: 300×400 mm print size needs a **308×408 mm PDF (4 mm bleed each side)** → our A3 (297×420) needs **305×428 mm** PDFs; per-product design templates downloadable from the catalogue; PDF/X preferred; resolution guidance per product page (300 dpi class for offset/digital poster work; wide-format inkjet uses dithered 720–1,200 dpi output).
  Sources: https://support.gelato.com/en/articles/8996362 · https://support.gelato.com/en/articles/9587689 (search extractions, 2026-12-22)

### 3.5 Blurb (blurb.com) — identified additional provider (book specialist)

- **Suitability.** Book specialist: photo books, layflat, **trade books (paperback, ImageWrap hardcover, linen hardcover with dust jacket)**, magazines, notebooks, wall art. Trade-book trim sizes are **5×8″, 6×9″, 8×10″ only — no A4, no A3**; 24–480 pages. Useful only if we re-layout the manuscript to 6×9″/8×10″; cannot serve the A4 or A3 products.
  Source: https://www.blurb.com/trade-books (retrieved 2026-12-22)
- **Full-colour quality options (trade books).** Papers: Standard B&W (50# white uncoated, 75 gsm), **Economy Color (70# white uncoated, 105 gsm)**, **Standard Color (70# white uncoated, 105 gsm)**; photo-book line has premium photo stocks (ProLine etc. — details ⬜ not separately verified here). Tools: BookWright, Adobe InDesign plugin, Lightroom presets, PDF Uploader, Canva PDF-to-book.
  Source: https://www.blurb.com/trade-books (retrieved 2026-12-22)
- **Printing costs.** Officially published reference points: paperback from **USD 8.99** (5×8, 24 pp, 50# white), ImageWrap hardcover from **USD 13.99**, linen hardcover + jacket from **USD 15.99**. Full per-page tables: **⬜ NOT PUBLISHED** statically — official Pricing Calculator only (https://www.blurb.com/pricing → calculator; retrieved 2026-12-22).
- **Distribution coverage.** Blurb Bookstore, **Amazon and Ingram retail distribution**, Instant Store (own storefront), bulk printing; **ships to 70+ countries/territories incl. Australia** (official shipping calculator lists Australia). No Australian production facility published (**⬜ NOT PUBLISHED** where AU orders are printed).
  Sources: https://www.blurb.com/sell · https://www.blurb.com/shipping (retrieved 2026-12-22)
- **Royalties & fees.** Selling-channel model (Instant Store margin, retail distribution via Ingram). Exact percentage splits by channel: **⬜ NOT PUBLISHED** on the pages retrieved; verify in-account before any use.
- **ISBN.** Trade books can carry own ISBN; Blurb ISBN assignment details **⬜ NOT PUBLISHED** on retrieved pages (verify in BookWright/publishing flow before use).
- **Proof copies.** Standard practice is ordering a copy of your own book at print cost; a formal proof procedure/price: **⬜ NOT PUBLISHED** on retrieved pages.
- **API/integration.** Official **RPI Print API** (Blurb's fulfilment partner — "every Blurb book is produced and fulfilled through RPI Print"): RESTful POD API, white-label/unbranded packaging, "no fees, no minimums"; Self-Service API (photo books) and Custom API (photo books, hardcover/paperback, notebooks, magazines); powers Canva/Minted-class integrations.
  Sources: https://blurb.com/print-api-software · https://blurb.com/sell (retrieved 2026-12-22)
- **File requirements.** BookWright/InDesign-plugin/PDF-upload pipeline with per-format templates; exact PDF/X stance **⬜ NOT PUBLISHED** on retrieved pages (Blurb's PDF Uploader accepts press-ready PDFs; verify specs in-account if Blurb is ever shortlisted).

### 3.6 ISBNs for an Australian publisher (cross-provider)

- **Thorpe-Bowker (myidentifiers.com.au) is the ONLY official ISBN agency for Australia** (Bowker trading as Thorpe-Bowker, headquartered Melbourne). Published prices (AUD, official site): single ISBN **$44**, 1 ISBN + barcode **$89**, **10 ISBNs $88**, 10 + barcode $133, 100 ISBNs $480, 1000 ISBNs $3,035; **new-publisher setup fee $55** (first purchase). Each format/edition needs its own ISBN.
  Sources: https://myidentifiers.com.au/identify-protect-your-book/isbn/buy-isbn · https://bowker.com/isbn-au · https://bowker.com/thorpe-bowker (retrieved 2026-12-22)
- Provider free ISBNs (KDP "Independently published"; IngramSpark "Indy Pub", US-only; Lulu free ISBN) all lock the ISBN to that platform and/or show a house imprint. **Proposal (for David's decision): own Thorpe-Bowker ISBNs under an Echoes & Visions imprint** so one identifier strategy serves KDP + IngramSpark + Lulu simultaneously and the publisher field shows our imprint, not a platform's. 10-ISBN block (AUD 88 + $55 setup) would cover manuscript paperback, manuscript hardback, workbook, expanded workbook, epilogue volumes and future editions — **proposal only; no purchase made or authorised**.

---

## 4. Comparison table

Retrieved 22 December 2026 from the sources cited in §3. ⬜ = not officially published (never estimated).

| Dimension | Amazon KDP | IngramSpark | Lulu | Gelato | Blurb |
|---|---|---|---|---|---|
| Book formats | Paperback, hardcover (5 trims, 75–550 pp) | Paperback (perfect, saddle-stitch 4–48 pp premium colour), hardcover (case lam ± jacket) | Paperback (perfect 32–800 pp), **coil, saddle stitch**, hardcover (case/linen wrap, min 24 pp) | Photo books/notebooks only (no trade distribution) | Trade paperback + 2 hardcover styles, magazines, photo books |
| Max trim | 8.5″×11.69″ custom (A4 ✓) | 8.5″×11.688″ (A4 ✓) | A4/US Letter ✓ | n/a (posters to A0) | 8×10″ (no A4) |
| **A3 / posters** | **No** | **No** | **No** | **Yes — A3, A2, A1, A0 + frames/hangers** | Wall art line (posters not verified here) |
| Colour quality tiers | Standard colour (not AU, not A4), Premium colour | Standard 50/70, Premium 70, **Ultra-Premium 70** | Standard Color, Premium Color (+80# coated) | 5 poster papers incl. **archival 250 gsm**, giclée 12-ink | Economy Color, Standard Color (70#) |
| AU printing/fulfilment | Amazon.com.au marketplace (paperback); hardcover no AUD rates | **Melbourne plant (ICGAUS)** | **AU print facility in network** | **AU local production hub** | ⬜ not published |
| AU retail distribution | Amazon.com.au + Expanded Distribution (40%) | **Ingram AU/NZ partners (Nile, James Bennett, Peter Pal, Uni Co-op…) + 40,000+ global** | Retail distribution (Amazon, Ingram, 40,000+) + Lulu Bookstore | Direct-to-consumer only | Amazon/Ingram retail distribution |
| Published print cost (our 24-pp A4 premium colour) | **AUD 6.42 fixed** (com.au, 24–40 pp large) | **≈ AUD 5.27** (2.57 + 24×0.1127, large premium) | ⬜ calculator only (USD "from" figures published) | n/a (poster: ⬜ dashboard) | n/a (no A4) |
| Fees | None | None (setup/revision free); 1.875% global distribution fee | None; 80/20 bookstore split; 50% distribution fee + 80/20 on retail | Free; optional Gelato+ AUD 45.99/mo (33% discounts) | ⬜ channel splits not published |
| Royalty model | 50/60% of list − print (AU 60% at ≥ AUD 13.99) | List − wholesale discount (40–55%, you set) − print − 1.875% | Bookstore: 80% of gross profit; Direct/API: 100% | You set retail, keep margin | ⬜ |
| ISBN | Free (KDP imprint, KDP-only) or own | Free **US-only** ("Indy Pub") or own ($85 US); AU → own (Thorpe-Bowker) | Free (Lulu imprint) or own; needed for retail distribution | N/A | Own; assignment details ⬜ |
| Proofs | Proof copies ≤5 at print cost, watermarked; author copies ≤999 | Free eProof; free option samples on request; print proof = direct order | Author copies at manufacturing cost | Sample orders (promo discounts vary); formal procedure ⬜ | ⬜ not published |
| API / order routing | **⬜ none published** | **⬜ none published** (manual/unofficial only) | **Official Print API** (sandbox, cost calc, file validation, webhooks, AUD) + Lulu Direct | **Official REST API** (quotes, orders, webhooks, sandbox, AUD, PDF/X) | **Official RPI Print API** (white-label) |
| File standard | PDF (no PDF/X required); 300 dpi min; fonts embedded; 3.2 mm bleed | **PDF/X-1a:2001 or X-3:2002**; 300 ppi CMYK; ≤240% ink; 3 mm bleed; fonts embedded | PDF; 300–600 PPI; fonts embedded; 3.175 mm bleed; RGB or CMYK | PDF/X-1a:2003 or X-4 preferred; 4 mm bleed (posters) | PDF via uploader; specs ⬜ |

---

## 5. Recommendation matrix by product type (PROPOSALS — subject to David George's approval)

Proposal basis: Australian owner and audience (AUD, Melbourne-print advantage), full-colour teaching content, CUP permission still pending (Phase 0 gate), Phase-3 order routing wants an API where possible.

| Product type | First proposal | Second | Rationale (sourced facts) |
|---|---|---|---|
| **Manuscript teaching book — A4 full-colour paperback** (`master-manuscript-revised-v1`, 24 pp) | **IngramSpark** premium colour (A4 ✓, AUD 2.57+0.1127/pp ≈ AUD 5.27; Melbourne printing for AU orders; Ingram AU/NZ wholesale; free revisions) | **KDP** premium colour large trim (AUD 6.42 fixed for 24–40 pp) as the Amazon.com.au consumer channel in parallel | Both accept A4; Ingram is the only one giving Australian bookstore/wholesale reach + local print; KDP adds Amazon AU storefront with zero fees. One own ISBN can serve Ingram; KDP would need a second ISBN per its rules (each format/edition own ISBN — Thorpe-Bowker block covers this). |
| **Same book, 6×9″ trade edition (future re-layout)** | IngramSpark small premium colour (AUD 2.57+0.0598/pp) | KDP 6×9 premium colour (AUD 2.42+0.085/pp) or Blurb 6×9 (from USD 8.99 B&W) | Small-trim rates are materially cheaper on both book platforms; Blurb only if photo-book-grade colour is wanted at trade sizes. |
| **Full-colour workbook** (`teaching-workbook-revised-v1`, A4, **11 pp today**) | **Lulu coil-bound A4** (coil = workbook-appropriate, lies flat; A4 ✓; AU production; Print API for storefront fulfilment) — **conditional on expanding to Lulu's published minimums or using saddle stitch** | **IngramSpark saddle-stitch premium colour** (4–48 pp ✓ at current 11 pp; A4 ✓) | Hard blocker found: 11 pp is below KDP's 24-pp minimum, below Ingram perfect-bind 18-pp, below Lulu perfect-bind 32-pp. Saddle-stitch/coil are the only bindings that fit the current page count; content expansion (§6.2) unlocks all bindings. KDP cannot print it at any page count below 24. |
| **A3 poster collection** (10 chapter posters + epilogue cinematic poster, 297×420 mm) | **Gelato** (A3 confirmed; premium matte 200 gsm or archival 250 gsm; AU local production; official API incl. AUD + PDF/X-1a/X-4; poster+hanger and framed options for premium tiers) | Australian trade printer (offshore/local offset) — **out of scope; not researched here** | KDP/IngramSpark/Lulu/Blurb trade lines: no A3 at all (max ≈ 8.5×11.7″). Gelato is the only researched provider that can fulfil the posters as designed, one-poster-per-order or as multi-item orders. |
| **Hardback edition (manuscript or expanded workbook)** | **IngramSpark** hardcover premium/ultra-premium colour (AUD 9.63+0.0604/pp small, +0.1170/pp large; jacket option AUD 12.03 base; distributed and printed for AU via Ingram) | **Lulu** case-wrap or linen-wrap hardcover (min 24 pp; spine table published; AU production; calculator pricing ⬜) | **KDP hardcover has no published Amazon.com.au rates** (marketplaces listed: US/UK/EU/PL/SE) — it cannot serve Australian hardback buyers. Note: at 24 pp no spine text is allowed (Ingram <48 pp; KDP <80 pp) — hardback makes sense only after content expansion. |
| **Storefront-integrated fulfilment (Phase 3 item 3)** | **Lulu Print API** (books/workbooks) + **Gelato API** (posters) | Blurb/RPI API (books, if 6×9/8×10 layouts adopted) | KDP and IngramSpark publish no ordering API — orders there flow through Amazon listings / wholesale, or manual publisher-direct orders (roadmap already allows manual fulfilment initially). |

**Proposed provider stack (single coherent recommendation):** IngramSpark (books: AU bookstore reach + Melbourne print) **and** KDP (Amazon.com.au consumer channel) **and** Gelato (A3 posters) — with Lulu Print API as the storefront-fulfilment engine for books if direct API routing is preferred over marketplace listings, and Blurb held in reserve for premium 6×9/8×10 photo-grade editions. All combinations use **own Thorpe-Bowker ISBNs** (proposal; AUD 88/10 + $55 setup if approved). No listing, purchase or account creation has been made.

---

## 6. Publication-ready specifications — exact changes required to OUR files

General invariants for every format: KJV Scripture wording preserved exactly (no re-flow edits to quoted text); CUP permission notice on the copyright page once Phase 0 resolves (roadmap); Australian/British English; corrected artwork editions v2 already embedded in the regenerated collection (per `digital-atlas-verification.md`). **New print files are generated as new files under governance — the 33-file collection is never overwritten** (roadmap non-goals).

### 6.1 Manuscript teaching book — A4 premium-colour paperback

**Primary candidate: IngramSpark A4 (210×297 mm) premium colour 70 lb paperback.**

| Item | Requirement (official) | Our file today | Exact change needed |
|---|---|---|---|
| Trim size | 8.268″×11.693″ (210×297 mm) — in Ingram trim matrix | A4 210×297 ✓ | None (keep A4; do not "convert" to US Letter) |
| Interior file | **PDF/X-1a:2001 or PDF/X-3:2002**, single pages, no spreads | `master-manuscript-revised-v1.pdf` — plain PDF from DOCX | Re-export from the DOCX master through Acrobat Distiller/InDesign to PDF/X-1a:2001 (fonts embedded, colours CMYK) |
| Bleed | 3 mm (0.125″) on three trim edges, none at gutter; **A4 with bleed = 213×303 mm page size** (guide chart) | MediaBox 210×297 — **no bleed** | Extend full-page plate backgrounds 3 mm past trim; set document size 213×303 mm; keep text ≥13 mm inside |
| Margins | ≥0.5″/13 mm recommended all sides (non-bleeding content) | DOCX default margins (unverified vs 13 mm) | Audit page layout; increase margins where plates/text sit <13 mm from trim |
| Colour space / ink | CMYK, 300 ppi images, ≤240% total ink; RGB/spot auto-converted at publisher's risk | RGB export (Office pipeline) | Convert artwork plates to CMYK (ISO Coated v2 or press profile) in the export; verify 240% ink limit; confirm 300 ppi at placed size (plates are the risk item) |
| Fonts | **All fonts embedded** (verified in Acrobat Properties) | DOCX-dependent; embedding unverified | Export with embedding forced; verify no "(not embedded)" entries |
| Spine width | Premium colour 70 lb bulk; **no spine text below 48 pages** (our 24 pp) | n/a | Cover file: leave spine blank; generate cover from IngramSpark template for ISBN+24 pp+premium-70lb; cover bleed 0.125″ past trim, 6 mm safety, CMYK, no crop marks |
| Page count | 24 ≥ 18 minimum ✓ | 24 ✓ | None |
| Resolution | 300 ppi; 175 lpi screening | Mixed (text vector ✓, plates unknown) | Re-export plates at ≥300 dpi at A4 placed size (roadmap Phase 3 already requires "300-dpi plate exports") |

**Secondary candidate: KDP A4 (8.27″×11.69″) premium colour, large trim (Amazon.com.au).** Deltas from the Ingram version: interior PDF (PDF/X not required, but harmless); page size with bleed = trim **+0.125″ wide, +0.25″ high** (8.395″×11.94″ ≈ 213.2×303.3 mm — effectively the same 213×303 sheet); margins by page count (24–150 pp: inside 0.375″/9.6 mm, outside ≥0.25″/6.4 mm — *less strict than Ingram; use the stricter Ingram margins to cover both*); spine = 24 × 0.0596 mm = 1.43 mm (colour paper formula), no spine text (<80 pp); min font 7 pt; images ≥300 dpi ≤600; cover built in the KDP Cover Calculator (binding: paperback, premium colour, white paper, A4 trim, 24 pp) which emits an exact PDF/PNG template; file ≤650 MB. One re-export satisfies both providers if we target PDF/X-1a + 213×303 mm + 13 mm margins (Ingram is the stricter superset).

### 6.2 Full-colour workbook — A4, 11 pages today

**Binding/page-count reality check (official minima):** KDP ≥24 pp — **impossible at 11 pp**. IngramSpark perfect-bound ≥18 pp — impossible at 11 pp; **saddle-stitch premium colour 4–48 pp ✓**. Lulu perfect-bound paperback ≥32 pp; hardcover ≥24 pp; coil/saddle-stitch minima not separately published (**⬜** — verify in the pricing calculator when shortlisting).

**Two proposal paths (David's decision):**
- **Path A — publish as-is (11 pp), saddle-stitch:** IngramSpark A4 saddle-stitch premium colour. File changes: same re-export chain as §6.1 (PDF/X-1a, 3 mm bleed → 213×303 mm, CMYK 300 ppi, fonts embedded, no spine text — saddle-stitch has no printable spine; cover = 4 pp of the sheet, template from IngramSpark generator). Print cost: ⬜ not in the extracted rate card — use the account calculator when authorised.
- **Path B — expand workbook to ≥32 pp** (add Scripture-index exercises from `scripture-index-v1`, genealogy/timeline worksheets from the explorers, epilogue study pages from `epilogue-companion-study-v1.docx`), then any binding opens up; **recommended target: Lulu A4 coil bound** (workbook-appropriate, lies flat; Lulu markets coil-bound educational books explicitly; AU production; Print API fulfilment). File changes: content expansion (editorial, under David's approval — no invented teaching content); then Lulu spec: single-page PDF at trim + bleed where used (0.125″/3.175 mm), images 300–600 PPI, fonts embedded, transparency flattened, safety margin ≥0.5″/12.7 mm, no crop marks; coil cover = separate PDF, **no spine calculation** (Lulu guide: coil/saddle-stitch need none); cover template generated by Lulu Pricing Calculator for the exact SKU.

### 6.3 A3 poster collection — 11 posters (10 chapters + epilogue cinematic)

**Candidate: Gelato premium matte 200 gsm (or archival matte 250 gsm for a premium edition), A3 297×420 mm.**

| Item | Requirement (official) | Our file today | Exact change needed |
|---|---|---|---|
| Print size | A3 29.7×42 cm — in Gelato's poster format list ✓ | 297×420 mm ✓ | None |
| Bleed | PDF must include bleed — official example: +4 mm each side (300×400 → 308×408) | MediaBox = exact trim, **no bleed** | Re-export each poster PDF at **305×428 mm** (4 mm bleed all sides) with background artwork extended; keep all text/keylines ≥10 mm inside trim (safe zone; Gelato templates give exact values per product) |
| File format | PDF preferred, **PDF/X-1a:2003 or PDF/X-4** (API docs); PNG/TIFF/SVG/JPEG also accepted | Plain PDF (PPTX/HTML export pipeline) | Re-export as PDF/X-4 (keeps transparency/live colour) or X-1a (flattened) — one consistent choice across all 11 posters |
| Resolution | Design templates per product; digital (HP Indigo, <A3) 175 lpi; wide-format inkjet above B2 — A3 may print on either | Vector text ✓; embedded plate raster resolution unverified | Verify every embedded raster ≥300 dpi at A3 placed size (297×420 → e.g. 3508×4961 px for full-page 300 dpi art); upscale is not acceptable — re-render from source artwork where short |
| Colour | CMYK conversion happens for out-of-gamut/neon colours; coated papers read closest to RGB preview | RGB export | Convert to the export profile; expect slight dulling on uncoated matte (official guidance) — order one sample poster before bulk listing (proposal) |
| Hanging/framing | Poster+hanger supports A3; framed sizes skip A3 (A4 then 28×43 cm+) | n/a | Offer A3 unframed + A3 poster+hanger; framed tier only if we re-layout to 30×40 cm or A2 |
| Order routing | API: productUid + single PDF per poster, `fitMethod: nofit` for exact-size files, AUD currency supported | n/a | Storefront Phase-3 integration posts one print file per poster; sandbox test orders are auto-cancelled (safe to trial) |

### 6.4 Hardback edition (after content expansion)

**Candidate: IngramSpark A4 (large) hardcover, premium or ultra-premium colour, 70 lb white.**
- Page count: ≥18 (hardcover 18–840 ✓ once expanded; at 24 pp allowed but **no spine text <48 pp** — plan expansion to ≥48 pp if spine title is wanted; KDP's equivalent threshold is 80 pp, Lulu hardcover min is 24 pp with a **fixed 6 mm spine for 24–84 pp**).
- File changes: interior identical to §6.1 (PDF/X-1a, 213×303 mm with bleed, CMYK 300 ppi, fonts embedded, ≤240% ink).
- Cover: hardcover is a **different cover file from paperback** — case-laminate wrap template from IngramSpark's generator (board + wrap + 0.5″/13 mm gutter/hinge allowances per File Creation Guide); dust-jacket variant adds 83 mm flaps + 6 mm folds (guide formula). Lulu alternative: spine from published table (24–84 pp → 6 mm), custom template from its calculator.
- AUD economics (official rate card): large hardcover premium colour AUD 9.63 + 0.1170/pp (e.g. 96 pp ≈ AUD 20.86 print); ultra-premium AUD 9.63 + 0.1559/pp; jacket +AUD 2.40 base. Minimum list prices then follow from the wholesale discount David sets (48–55% suggested for AU/UK) + 1.875% distribution fee — **pricing proposals are M11-03's scope, not set here**.

### 6.5 Cross-format production checklist (all candidates)

1. Re-export pipeline once, to the strictest spec (Ingram PDF/X-1a + 3 mm bleed + 13 mm margins + CMYK 300 ppi + ≤240% ink + embedded fonts) — satisfies IngramSpark, KDP and Lulu interiors with per-provider cover files only.
2. Covers are always provider-specific (spine width formulas differ: KDP colour 0.0596 mm/pp; Lulu paperback (pp÷17.48)+1.524 mm; Ingram from template generator) — generate from each provider's official template tool at final page count, after ISBN assignment.
3. Verify fonts embedded + no crop marks + flattened transparency in every export (Acrobat preflight); KDP additionally ≤650 MB, Ingram ≤1.5 GB.
4. Proof sequence before any listing (roadmap Phase 3 acceptance): IngramSpark free eProof → IngramSpark print proof (publisher-direct order) and/or KDP watermarked proof copy (≤5) → colour/legibility check on plates 01/06/08/09/10 (roadmap-named) → Gelato single A3 sample poster → **David's inspection and approval** before retail listings go live. All proof purchases require David's authorisation (spend).

---

## 7. Not-published register (⬜ NOT PUBLISHED — verified absent or account-gated, 22 December 2026)

1. Lulu per-specification print cost tables (interactive calculator only; no static rate card).
2. Lulu coil-bound / saddle-stitch minimum page counts (only perfect-bind 32 and hardcover 24 published).
3. Gelato per-unit poster base prices and shipping rates (dashboard/account catalogue only).
4. Gelato formal proof-copy procedure (samples are ordinary paid orders; promos vary).
5. IngramSpark saddle-stitch unit pricing (not in extracted 2026 rate-card rows; account calculator).
6. IngramSpark publisher-direct order-handling fee amount ("calculated at time of order").
7. KDP: any public print-ordering API (none published; fulfilment is marketplace-only).
8. IngramSpark: any self-serve ordering API (none published; third-party browser automation is unofficial).
9. Blurb: royalty/commission splits per selling channel; ISBN assignment details; proof-copy procedure; PDF/X stance; where Australian orders are printed.
10. KDP hardcover on Amazon.com.au (no AUD hardcover rates published; hardcover marketplaces listed exclude AU).
11. KDP standard-colour ink on Amazon.com.au (marketplace list excludes com.au; also excluded for A4 trim).

---

## 8. Decisions required from David George

1. **Provider stack approval (proposal §5):** adopt IngramSpark (books/AU wholesale) + KDP (Amazon.com.au consumer) + Gelato (A3 posters), with Lulu Print API as the storefront-fulfilment engine for books/workbooks? Alternatives: Lulu-only (single API, weaker AU bookstore reach) or IngramSpark+Gelato only (no Amazon AU listing).
2. **ISBN strategy (proposal §3.6):** purchase a Thorpe-Bowker 10-ISBN block (AUD 88 + AUD 55 new-publisher setup — **spend, requires authorisation**) under an Echoes & Visions imprint, vs platform free ISBNs (KDP "Independently published" / Lulu house imprint; IngramSpark's free ISBN is unavailable to non-US publishers)? Own ISBNs are the only way one edition can be distributed through both IngramSpark and KDP with our imprint.
3. **Workbook path (§6.2):** Path A — publish the 11-page workbook now as saddle-stitch (IngramSpark), or Path B — expand to ≥32 pp (editorial work: Scripture-index/genealogy worksheets + epilogue study material) then coil-bind via Lulu? (KDP is excluded at the current page count either way.)
4. **Poster paper tier (§6.3):** premium matte 200 gsm as the standard A3 edition, archival matte 250 gsm as a premium tier, or both? Plus: offer A3 poster+hanger (no framed A3 exists — framed would need a 30×40 cm/A2 re-layout)?
5. **Hardback:** defer until manuscript expansion ≥48 pp (spine text possible), or offer a 24-pp jacket-less case-laminate now (no spine text)? IngramSpark AUD rates verified; KDP hardcover cannot serve AU buyers.
6. **Proof budget authorisation (spend):** approve ordering, when the time comes, one IngramSpark print proof + up to 5 KDP watermarked proofs + one Gelato A3 sample per chosen paper tier (est. at published print costs + shipping; exact shipping ⬜ until accounts exist) — required by roadmap Phase 3 acceptance ("proof copies ordered and inspected (David)").
7. **API integration scope (Phase 3 item 3):** authorise Lulu Print API + Gelato API integration work against their sandboxes (no live spend in sandbox), keeping IngramSpark/KDP as manual/marketplace fulfilment initially?
8. **Gelato+ subscription:** remain on the free tier (no product discounts) until poster volume justifies AUD 45.99/month or A$359.99/year (up to 33% product discounts)? Recommendation: start free; revisit at sustained volume.
9. **6×9″/8×10″ trade re-layout (Blurb or small-trim Ingram/KDP):** approve as a future product, or keep the family A4/A3-only for v1?

*No listing has been published, no ISBN purchased, no proof ordered, no provider contacted and no charge incurred in producing this comparison. All prices cited are the providers' own published rates/proposals retrieved 22 December 2026 and require re-verification at execution time.*

---

## Appendix A — Source register (all retrieved 22 December 2026)

**Amazon KDP:** Print Options `kdp.amazon.com/en_US/help/topic/G201834180` · Color Ink Options `…/GX56BFPW4BKNPGFW` · Paperback Printing Cost `…/G201834340` · Hardcover Printing Cost `kdp.amazon.com/help/topic/GHT976ZKSKUXBB6H` · Paperback Royalty `…/G201834330` · Print Book Pricing Page `…/G8BKPU9AGVZSF9QF` · Expanded Distribution `…/GQTT4W3T5AYK7L45` · Hardcover `kdp.amazon.com/help/topic/GAVW3FZZAKA2KY3B` · Get an ISBN `…/GTJ8LBXL6Z4WV5QX` · What is an ISBN/Imprint `…/G201834170` · Proof and Author Copies `…/G202131440` · Order proof/author copy `kdp.amazon.com/help/topic/GVEG4YA9G2T7N6DR` · Paperback Submission Guidelines `…/G201857950` · Trim/Bleed/Margins `…/GVBQ3CMEQW3W2VL6` · Cover Calculator `kdp.amazon.com/cover-calculator` · Royalty Calculator `kdp.amazon.com/royalty-calculator` · Paperback Printing in Australia `kdp.amazon.com/help/topic/GJX5NGJX75QBTJM9` (search-extracted; direct fetch 404).
**IngramSpark:** Pricing `ingramspark.com/pricing` · **Rate Card 2026 (AUD)** `ingramspark.com/hubfs/Rate%20Card_IngramSpark_2026.pdf` · File Creation Guide `ingramspark.com/hubfs/downloads/file-creation-guide.pdf` · User Guide `ingramspark.com/hubfs/downloads/user-guide.pdf` · FAQs `ingramspark.com/faqs` · help articles (search-extracted where bot-blocked): `5341425168013` (trims/bindings/papers), `360010523112` (trim sizes), `360036220452` (colour trims/saddle-stitch), `5281151762445` (samples + colour options), `5281052563725`/`208999486`/`360059755492` (ISBN), `360005040332` (retail partners incl. AU/NZ), `5338730802957` (ICGAUS/Melbourne), `5281068123789` (About/distribution), `5281059609101` (discounts), `5341507452173` (title setup), `8124581297293` (custom trim), `115005443446` + `16087075277709` (calculators) — all `help.ingramspark.com/hc/en-us/articles/…`.
**Lulu:** Pricing Calculator `lulu.com/pricing` · Products `lulu.com/products` · Create print books `lulu.com/create/print-books` · Sell on Lulu `lulu.com/sell/sell-on-lulu` · help.lulu.com articles: `64000255486` (create a print book), `64000262744` + `64000255464` (creator revenue), `64000255458` (retail pricing), `64000255307` (shipping/production incl. Australia), `64000255474` (printing basics), `64000255302` (POD basics) · Book Creation Guide `assets.lulu.com/media/guides/en/lulu-book-creation-guide.pdf` · Lulu Direct Integration Guide `assets.lulu.com/media/guides/en/lulu-direct-integration-guide.pdf` · API Getting Started Guide `assets.lulu.com/media/guides/en/lulu-api-getting-started-guide.pdf` · Developer portal `developers.lulu.com` · OpenAPI spec `api.lulu.com/api-docs/openapi-specs/openapi_public.yml` · `help.luludirect.lulu.com/…/64000310950` (pricing & shipping calculator) · official blog `blog.lulu.com/simple-self-publishing/` (free ISBNs).
**Gelato:** Home `gelato.com` · Pricing `gelato.com/pricing` · Subscription plans `gelato.com/subscription-plans` · POD Australia `gelato.com/print-on-demand/australia` · Custom posters AU `gelato.com/au/custom-posters` (search-extracted) · support.gelato.com articles: `8996200` (poster papers/formats), `9820203` (size tables incl. A3–A0), `9587689` (print technologies), `8996362` (dimensions/bleed), `8996283` (archival/giclée), `8996313` (Gelato+ AUD pricing), `8996310` (free vs Gelato+), `8996301` (subscription FAQ), `8996572` (API sandbox) · API docs `dashboard.gelato.com/docs/` + `/docs/orders/v4/create/` + `/docs/get-started/` + `/docs/guides/order-artwork/`.
**Blurb:** Trade books `blurb.com/trade-books` · Pricing `blurb.com/pricing` · Shipping `blurb.com/shipping` · Sell `blurb.com/sell` · RPI Print API `blurb.com/print-api-software`.
**ISBN (Australia):** Thorpe-Bowker `myidentifiers.com.au/identify-protect-your-book/isbn/buy-isbn` · `bowker.com/isbn-au` · `bowker.com/thorpe-bowker`.
**Internal:** `docs/biblical-atlas/regenerated-collection/v1/MANIFEST.json` + `digital-atlas-verification.md` (asset inventory, checksums) · `docs/biblical-atlas/README.md` (programme record) · `docs/biblical-atlas/m10b-public-launch-roadmap.md` Phase 3 (POD requirements, KDP-excludes-A3 note) · PDF geometry measured directly from collection files (22 December 2026).

*Soli Deo Gloria.*
