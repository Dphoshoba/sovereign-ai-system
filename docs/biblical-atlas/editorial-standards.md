# Biblical Atlas — Editorial Standards

**Applies to:** every chapter of the Interactive Biblical Atlas (*From Creation to Eternity*).
**Relationship to platform policy:** extends — never relaxes — `docs/governance/EV-BIBLE-AUTHORITY-001.md` and the EV-REG-SPEC publication thresholds. Where this document and platform governance differ, platform governance wins and this document is amended.

## 1. Biblical authority requirements (EV-ATLAS-01 §6, preserved verbatim in intent)

1. The former sacrifices could not take away sins. Christ's perfect sacrifice obtains eternal redemption — Hebrews 9–10.
2. Christ was conceived by the Holy Ghost and born of the virgin Mary. Unsupported chromosome claims must not be published.
3. Matthew traces the genealogy through Solomon and Luke through Nathan. The maternal-line interpretation of Luke must be identified as traditional interpretation.
4. Moses mediated the Mosaic Covenant; Aaron served as high priest.
5. Abraham's sacrificial substitute was a ram — Genesis 22:13.
6. The anchor of the soul enters within the heavenly veil — Hebrews 6:19–20.
7. God's sovereignty was never lost; humanity's delegated dominion was affected by sin.
8. Distinguish explicit Scripture, theological interpretation and illustrative typology (aligns with EV-BIBLE-AUTHORITY-001 Categories A / B / D).
9. Salvation does not imply immunity from all present earthly suffering.
10. Christ's sacrifice is completed, while His everlasting priesthood continues.

## 2. Translation policy

- **Atlas default: KJV** (public domain — safe for quotations, printables and downloads without licence exposure), per EV-ATLAS-01 §6.
- Platform `EV-BIBLE-AUTHORITY-001` authorises **ESV** as the exclusive article primary-source pathway; KJV is a distinct, detectable identity (`scripture:kjv`) and is **not** assumed identical to ESV wording.
- Every scripture reference in the atlas records its translation explicitly (`{ reference, translation }`). Quotation accuracy is verified against the named translation.
- The atlas collection does not alter article-side ESV governance in any way.

## 3. Content integrity

- Teaching content comes **only** from the authoritative master manuscript. Missing manuscript content is never invented — fields stay empty/null and render an explicit "awaiting manuscript" state.
- Subtitles, summaries, timelines, genealogies and applications are imported or recorded as unavailable; no speculative dates or precision.

## 4. Publication governance (fail-closed)

A chapter is publicly available only when **all** hold (enforced by `lib/biblical-atlas/publication-guard.ts`, tested):

- Valid chapter metadata (`lib/biblical-atlas/validation.ts`).
- Human editorial approval with recorded approver identity and timestamp (L2 human authority — the platform never self-approves).
- Scripture verification complete, with verifier identity and timestamp.
- Artwork verification complete whenever illustrations exist; alt text mandatory on every illustration.
- Real teaching content present — placeholder chapters can never be published.
- No broken resources: `available` requires an `href`; `unavailable` forbids one and requires an explanatory note.

Draft content must not leak through public routes, metadata, search indexes, sitemaps or downloads. While all chapters are draft (Phase 01) the entire `/biblical-atlas` subtree is editor-only and `noindex`.

## 5. Accessibility standards

- Approved text pairings only (`lib/biblical-atlas/theme.ts` → `ATLAS_TEXT_PAIRS`), each asserted ≥ WCAG AA 4.5:1 by automated test:
  - Cream `#FFF8E7` or white `#FFFFFF` text on royal navy `#0B1930`
  - Gold `#D4AF37` accents on royal navy `#0B1930` (8.3:1)
  - Dark text `#111827` on cream `#FFF8E7` (16.8:1)
- **Gold is never text on cream** (≈2:1 — fails AA). A test pins this failure so it cannot be reintroduced.
- No essential teaching is conveyed by colour alone: every status (draft/available/unavailable) is explicit text.
- Keyboard-accessible navigation with visible gold focus rings (`:focus-visible`, 3px).
- Responsive layouts: card grid collapses to a single column on mobile; navigation wraps.
- Meaningful illustrations always carry alternative text (validation-enforced).
- This prevents the low-contrast lettering defects of earlier teaching handouts.
