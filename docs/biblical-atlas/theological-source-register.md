# Biblical Atlas — Theological Source Register (EV-ATLAS-04 / 04A)

**Content files:** `content/biblical-atlas/explorers/*.ts` (hand-authored, typed; every record carries its own `provenance` string)
**Translation:** KJV (atlas default per EV-ATLAS-01 §6) · **Every record:** `editorialStatus: "draft"` · `scriptureVerification: "unverified"`
**Aggregation:** `lib/biblical-atlas/explorer.ts` — `THEME_EXPLORERS` (6), `EPILOGUE_EXPLORER` (registered separately), `ATLAS_COVENANTS` (5), `getThemeExplorer()`, `covenantComparisonTable()`.

## Content-origin policy (§4)

Two origins, never conflated:

- **`manuscript`** — teaching text drawn from the master manuscript chapters (sha256 `aa2a5eda30489a46…`), each entry's provenance naming the source chapter/section.
- **`newly-developed`** — teaching developed directly from the cited Scriptures for EV-ATLAS-04/04A; every entry carries scripture references, classification, provenance, related chapters and related timeline events.

Classifications follow EV-BIBLE-AUTHORITY-001 §3 extended per §4: `explicit-scripture`, `theological-interpretation`, `traditional-interpretation`, `illustrative-typology`, `practical-application` — rendered as visible text badges on every card.

## Covenant registry (5)

| Covenant | Sign recorded | Mediator recorded |
|---|---|---|
| Noahic | Rainbow — explicit (Genesis 9:12-13) | None recorded |
| Abrahamic | Circumcision — explicit (Genesis 17:11-13) | None recorded (God binds Himself by oath) |
| Mosaic | **None invented** — Sabbath noted as "a perpetual sign" (Exodus 31:16-17) without labelling it the covenant sign | Moses mediated; Aaron served as high priest (offices never merged) |
| Davidic | None identified in Scripture | None recorded (Nathan a messenger, not mediator) |
| New | **None invented** — Lord's Supper recorded as memorial (1 Corinthians 11:23-26), not labelled a sign | Christ — Mediator and Surety (Hebrews 8:6; 7:22) |

Eden: introductory theological context only (`EDEN_CONTEXT`) — no covenant classification imposed.
Four New Covenant provisions: Transformation / Relationship / Revelation / Forgiveness, each tied to Hebrews 8:10-12 + Jeremiah 31:33-34, plus the Jeremiah-context explanation preserving Israel and honestly describing Gentile participation (Romans 11; Ephesians 2-3).

## Six thematic explorers

| Theme | Manuscript source | Key safeguards encoded (test-enforced) |
|---|---|---|
| blood | ch 04 | 8-step progression; ram not lamb (Genesis 22:13); Eden covering = illustrative, Genesis records no explicit sacrifice; Abel's offering ≠ Abel's blood; kaphar wider range, Romans 5:11 "atonement" = reconciliation; seven provisions with exact references; Hebrews 9-10 central distinction |
| priesthood | ch 05 | 10-facet comparison; "Judahic" never a formal order name; Hebrews 6 oath ≠ Hebrews 7 oath; anchor rendered WITHIN the veil (structural containment test); finished sacrifice vs continuing intercession |
| dwelling | ch 06 | 8-step progression; all ten §8 references present; omnipresence vs manifested presence; Temple fixed-not-permanent (1 Kings 8:27); individual temple ≠ corporate habitation |
| salvation | ch 07 | Ark typology table classified `illustrative-typology`; "Ark of Salvation" not a biblical title; threefold framework labelled teaching categories; no immunity from suffering; Hebrews 6:13-20 |
| kingdom | ch 08 | 11-step progression; sovereignty never lost; no explicit legal transfer to Satan; Revelation 20 positions identified as differing, none universally established |
| paradise | ch 09 | 10 comparisons with explicit/illustrative Kind column (9 explicit, marriage illustrative); Revelation 21:23 — no-need ≠ cessation of sun/moon |

## EV-ATLAS-04A epilogue — The Rod of His Strength

- **Route:** `/biblical-atlas/explore/rod-of-his-strength` — resolved by `getThemeExplorer()` after the six themes; **registered separately** (`EPILOGUE_EXPLORER`, never inside `THEME_EXPLORERS`); the canonical ten-chapter registry is untouched (test-enforced).
- **Content:** 13 teaching entries covering all 12 required relationships (the rod↔Spirit synthesis carries its own entry); past/present/future framework as both comparison table and provision set; all 13 foundational reference groups cited structurally (test-enforced).
- **Safeguards (qualifications, test-enforced):** rod↔Spirit identification is theological synthesis of Acts 2:33 / Matthew 12:28 / John 16:7-15 — "NOT an explicit definition in Psalm 110"; heavenly-Zion reading labelled synthesis with Hebrews 12:22-24; Holy Spirit a divine Person (lied to, grieved — Acts 5:3-4; Ephesians 4:30), never an impersonal force; present reign distinguished from consummation; no claim suffering has ceased; willing people (Psalm 110:3) + weapons not carnal (2 Corinthians 10:3-4) — no coercion commission; Ark of Salvation illustrative only.
- **Diagram:** `RodOfStrengthDiagram` — five labelled zones (heavenly Zion/throne, rod of strength, Spirit's liberating ministry, Ark refuge, nations & kings subject), composing `AnchorVeilDiagram` so the anchor renders inside the veil. Native `<details>` interaction, semantic text zones, no colour-only meaning.

## Verification boundary

Automated checks validate **format, structure, provenance and safeguard wording** — never theological correctness. Scripture verification (human, identity + timestamp) and pastoral review remain outstanding for every record. Automated checks are not represented anywhere as theological certification (§13).
