# M12R — READY FOR FINAL OWNER ACCEPTANCE (consolidated report)

**Programme:** EV-ATLAS-M12R — Consolidated Authorial and Commercial Refinement.
**Candidate:** branch `hermes/ev-atlas-m12`, M12R commit (draft PR #28 — verification only; **not merged**, merge forbidden without your written GO).
**Guards held:** production v2.1 sealed and untouched; `publicationEligible:false`; HOLD on publication, payments, listings, spend, correspondence, key rotation; Cambridge written permission gates all sale (conditions apply to free distribution too).

## R1 — Publication artwork and cover correction ✅

Root cause of every crop: the cover frame used `object-fit:cover` at a fixed 560 px — replaced with aspect-ratio-preserving `contain` on the cream plate (`scripts/atlas/m12_build_covers.py`). All nine originals unchanged (approved plates, governed inventory untouched). Verified at full resolution by vision:

- **Presentation cover:** complete "JESUS CHRIST — THE CENTRE OF GOD'S REDEMPTIVE PLAN" heading with all seven thread panels + Big Picture/Our Response boxes.
- **Promised Seed cover:** both genealogy panels complete (Matthew 1:1–17 royal/covenant emphasis; Luke 3:23–38 Christ-and-humanity, incl. the "as was supposed" qualification).
- **Rod & Ark cover:** heavenly anchor entirely within the veil; all three chains with identities (THE PROMISE / THE OATH / THE ANCHOR) and their ship/ark attachments; Christ enthroned with sceptre; descending dove; rescued humanity boarding; earthly kings at right.
- **8-vs-9 reconciliation:** package now embeds all nine families (chapter presentations added).
- **Contact sheet regenerated** (`covers/contact-sheet.html` + `.jpg`, 3×3, full width, vision-verified complete).

## R2 — Publication and print quality ✅

Derived editions only; originals and historical editions retained; no filler; theology verbatim from the approved content modules (`scripts/atlas/m12r_build_print_edition.py`, regenerable):

- `m12r/print/master-manuscript-print-edition-a4.pdf` — 26 pp on A4+3 mm bleed canvas (216×303 verified); title page, contents with real folios, "how to use" front matter; serif 11 pt justified body, navy display heads, distinct scripture refs, running heads + folios; approved illustrations full measure, undistorted; safe margins 14 mm inside trim. Vision-verified.
- `m12r/print/posters-optimised/` — ten A3 posters re-typeset for printed-size legibility (title 34 pt → stamp 9 pt scale, artwork 231 mm). Vision-verified; ref-serialisation defect found and fixed.
- Provider print files: interior ready; **PDF/X-1a/CMYK conversion = prepress step (⬜ no Ghostscript here)**; cover template ⬜ (Ingram generator needs account login); spine ≈2.7 mm, no spine text (<48 pp).

## R3 — Commercial reconciliation ✅ (`m12r-r3`)

Bundle value exact and non-duplicated: separate families 195 (F5 inside F3 ten-pack) vs bundle 99 = **49.23% discount**. Digital vs physical nets (28.22 vs 18.97/16.70 GST-inclusive); D2C vs wholesale vs KDP (18.97 / 9.23–5.49 / 8.55); fee stacks domestic+international+FX+Tax Basic at 29/99/299; refunds free, disputes A$25; shipping/handling ⬜ calculator-gated; institutional premium-vs-retail (181 / 342). **Package commerce section populated** with the actual m12-04 findings + official references (root cause of the empty section: the generator rendered only pipe tables — prose renderer added). Nothing activated.

## R4 — Public education and ministry ✅

Free experience accepted as direction (ten chapters, explorers, gallery, search, pathways, Psalm 110 epilogue — test-pinned). `m12r-r4-institutional-licence-terms.md` (delegated, verified): T1–T4 allowance matrix (sites, users, class sizes, printing caps, redistribution/LMS rules, offline, term-vs-perpetual), plain-legal-English draft terms marked **DRAFT — NOT ADOPTED — not legal advice; AU counsel review recommended**, benefit-vs-free-tier summary, cost/benefit arithmetic, Cambridge gate conditioning every printing allowance, administration (issuance/renewal/attestation/suspension/upgrades). No outreach, no adoption.

## R5 — Physical publishing pilot ✅

IngramSpark accepted as preferred candidate. Spec prepared (`m12r-r2` §3): A4 premium-colour 70 lb perfect-bound master manuscript, Melbourne print, 5.27/copy (2026 rate card reconfirmed 2026-12-22); independently owned ISBN via Thorpe-Bowker (AUD 143 — **not purchased**); proof path eProof → free samples → publisher-direct printed proof at cost (**not ordered**). Reconfirmation added: **AU adds 10% GST to Ingram printing/shipping on publisher-direct orders** (pricing-review input); US handling US$1.99/order, AU ⬜. Hardback, subscriptions, extra channels deferred.

## R6 — Documentary authorial refinement ✅ (`m12r-r6`)

Eight owner-proposed revised lines presented verbatim as **PROPOSALS for final authorial acceptance** (none approved yet), each with the current draft line and a safeguard check (framework labels, disputed-chronology honesty, covering-vs-taking-away, synthesis labels all preserved). **Every remaining draft connective presented in full**: C1-N7, C3-N3, C7-N5, EPI-N16, the SF-17 short-form hook (with its KJV hook line and required caption), and the three pilot-authored DC-P1…P3 — 16 lines total awaiting decision. Legacy statuses reconciled honestly: the directive's "17" is unverifiable against the file on disk (13 marked passages); recorded ⬜; nothing newly certified. No-dates rule, Rapture position, approved Scripture wording preserved.

## R7 — Original musical score ✅ (`m12r-r7`, delegated, verified)

Seven leitmotifs tied to the teaching's seven threads as verified from the content modules (keys, modes, tempi, metres, intervallic cells, instrumentation, dynamics, development points); unifying "purpose cell"; concluding doxology design combining the motifs at the Psalm 110 culmination; **23-cue sheet aligned to the pilot storyboard timecodes** with narration-interaction and sound-design notes; ~140 wpm pacing + ducking; technical delivery spec (marked ⬜ proposals — no repo standard exists). **David George remains composer and creative director**; nothing commissioned, licensed or published.

## R8 — Commerce and security ✅ (`m12r-r8`)

Stripe Checkout accepted for further evaluation, not activation. Acceptance checklist itemised (tax-agent consultation, LVIG, AU GST-on-printing recorded, webhook SDK swap + idempotency, refund→revoke, migrate-not-push, monitoring, legal texts) with statuses. Credential inventory **re-run: 0 rows** — sequencing reconfirmed (Phase 1 key+deployment before any connector write; Phase 2 rehearsal-only). No migration, rotation or live secrets.

## R9 — Final assurance ✅

- Hosted CI on the exact final M12R candidate (`0b3aff4a`): run **51062611516 — gates SUCCESS; B12 completed success: 4,623/4,634 with exactly the six recorded hosted-baseline residuals (newsletter ×2, youtube-r1 ×4), artifact downloaded and names extracted; zero atlas/learn/store/connector failures.** Prior M12 runs 51049456231/51052577429 identical.
- Every corrected cover and print sample reviewed at full resolution (vision records above; samples embedded in the package).
- **Owner package regenerated in HTML (7.2 MB) and PDF (44 pp) and copied to your Windows Desktop** — now including contact sheet, print-edition samples, populated commerce findings, all R1–R8 refinement extracts, and the **single final decision register** (A approved/recorded · B approved-in-principle · C proposed-awaiting-acceptance · D pending-external/authorisation).

## Decisions requested (single register, package §12)

C1 covers+sheet · C2 print edition+posters · C3 pricing/reconciliation · C4 licence terms · C5 eight narration lines · C6 remaining connectives · C7 cue sheet · C8 ISBN+proof spend · C9 tax consultation · C10 encryption sequencing · C11 animatic. Plus D-items (Cambridge; go-live authorisations). Acceptance ≠ publication/launch/spend — each remains a separate instrument.

*Evidence: `docs/biblical-atlas/m12r/` (r2, r3, r4, r6, r7, r8 docs; print/ + print/samples/), `m12/covers/` (9 corrected + contact sheet), regenerated package HTML+PDF (repo + Desktop). Soli Deo Gloria.*
