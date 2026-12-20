# Asset Intake Manifest (EV-ATLAS-FINAL-001, dependency §1)

**One manifest for every required artwork file.** Intake route for all items: actual file → `scripts/atlas/import_resources.py` conventions (bytes, sha256, dimensions/format verification, provenance record, status `pending-review`) → David George's visual inspection → recorded acceptance in `review-decisions.md` → correction closed / gallery registry updated with explicit supersedes relationship. **Originals are never overwritten.** Dimensions match the gallery registry (`content/biblical-atlas/gallery.ts` — authoritative at intake).

| Intake filename (proposed) | Replaces | Dimensions | Format | Correction ID(s) closed on acceptance | Placement | Spec reference | Priority |
|---|---|---|---|---|---|---|---|
| `image12_v2.jpg` | image12.jpg (preserved) | 1672×941 (≥; JPEG quality ≥ 90) | JPEG | corr-chromosome-claims, corr-luke-traditional-reading | gallery plate 02 · chapter 02 illustration · TR-01 pack artwork | `plate-02-correction-spec.md` | **REQUIRED (decision 2026-12-17)** |
| `image16_v2.jpg` | image16.jpg (preserved) | 1672×941 (≥) | JPEG | corr-temple-fixed-sanctuary | gallery plate 06 · chapter 06 illustration · TR-09 pack | `artwork-correction-specs.md` §Plate 06 | **REQUIRED** |
| `image1_v2.png` | image1.png (preserved) | 1536×1024 (≥) | PNG | corr-front-lettering-review | front matter (excluded from chapter content) | specs §Front matter | DEFERRED — David's visual decision first |
| `image13_v2.jpg` | image13.jpg | 1671×941 (≥) | JPEG | corr-moses-aaron-offices (already satisfied in proof; v2 only if M09 adopts Eden-as-context relabel) | plate 03 · chapter 03 · TR-04 pack | specs §Conditional | CONDITIONAL — M09 |
| `image15_v2.jpg` | image15.jpg | 1672×941 (≥) | JPEG | corr-anchor-within-veil (substantially satisfied; v2 only if M09 requires chain-contained or King lettering) | plate 05 · chapter 05 · TR-07/08 packs | specs §Conditional | CONDITIONAL — M09 |
| `image17_v2.jpg` | image17.jpg | 1672×941 (≥) | JPEG | — (adds explicit analogy label) | plate 07 · chapter 07 · TR-10 pack | specs §Conditional | CONDITIONAL — M09 |
| `image20_v2.jpg` | image20.jpg | 1672×941 (≥) | JPEG | corr-perfect-sacrifice-distinction (substantially satisfied; v2 only if M09 requires once-for-all explicitness) | plate 10 · chapter 10 · TR-14 pack | specs §Conditional | CONDITIONAL — M09 |
| ~~`epilogue-panorama-rod-dove_v1.{png,jpg}`~~ | — (new) | **RESOLVED 2026-12-18 (R8 acceptance):** intaken as `epilogue-panorama-rod-dove_v1.png`, 1670×941 PNG, 3,431,525 B, sha256 `1d58439bd3919e1b…`; thumbnail `thumb_epilogue-panorama-rod-dove_v1.jpg` (420×237); registered gallery plate 11 (approved); embedded in R10–R13 candidates | PNG | — | epilogue explorer · gallery · E11 poster/deck/study/manuscript | R8 acceptance record in `review-decisions.md` | **DONE** |
| `epilogue-rod-dove-cinematic_v1.{png,jpg}` | — (new) | 16:9 ≥ 3840×2160 + 4:5 crop | PNG/JPEG | — | epilogue standalone artwork (R9) | same spec, single-subject variant | REQUIRED for R9 |

**Lettering policy for all corrected editions:** high contrast (≥ 4.5:1), no misspelled biblical names, no invented quotations, embedded Scripture references must be KJV-form and range-valid (machine re-audit at intake via the audit scripts), the plate-02 edition must carry the traditional-interpretation qualification for the Luke maternal line.

**Not in this manifest (no file required):** plates 01, 04, 08, 09 (inspection evidence satisfies requirements; register entries close on David's acceptance of the EXISTING proofs). Epilogue documents R12/R13 (generated, draft v0 exists). Documentary media (brief/script only at M04-final).

## Intake record — corrected editions v2 (2026-12-19, FINAL-002 §3 + David's intake authorisation)

Source: `C:\Users\David\Downloads\EV_Atlas_Corrected_Artwork_Candidates.zip` (6 entries: 5 PNGs + supplier manifest `artwork-intake-manifest.json`, status "candidate-pending-authorial-acceptance"). Supplier checksums matched the extracted bytes exactly. Intaken via `scripts/atlas/import_resources.py` (thumbnails regenerated; `sources.ts` inventory now 17 plates + 17 thumbnails); gallery registry + chapter illustration records switched to the corrected editions; originals preserved unchanged in the inventory as superseded.

| File (intaken) | Supersedes | Bytes | sha256 | Inspection verdict (agent, full resolution) |
|---|---|---|---|---|
| `image12_v2.png` | image12.jpg | 2,943,885 | `746c739921d29083…` | PASS vs E.2 spec: chromosome panel absent; Luke maternal line labelled "traditional interpretation, not explicit Scripture"; eleven approved milestones as "selected, not consecutive"; refs valid (John 1:1-14; Luke 1:35; Heb 10:5-10; Gen 3:15; Gal 3:16; Heb 10:5-14; Matt 1:1-17; Luke 3:23-38). **Deviation:** Luke note shortened vs spec sentence ("nowhere names Mary as Heli's daughter / 'son-in-law'" clauses absent) — substance retained; recorded for authorial review |
| `image13_v2.png` | image13.jpg | 3,229,325 | `debcc9871fd69fd9…` | PASS: Eden unnumbered "THE CONTEXT" panel beside five numbered covenants; refs valid; "CHRIST — THE FULFILMENT" |
| `image15_v2.png` | image15.jpg | 3,215,392 | `f1f426fc66e742ba…` | PASS: anchor within the veil (banner + subtitle); "King and Everlasting High Priest" lettering; finished-sacrifice/continuing-intercession panels. **Note:** chain drawn reaching outward through the veil opening — captioned, misreading risk resolved; recorded for authorial review |
| `image16_v2.png` | image16.jpg | 3,261,362 | `76f570a89aa23dbf…` | PASS vs E.4 spec: "A fixed earthly sanctuary" + 1 Kings 8:27 (KJV) negation; eight-stage progression; Rev 21:22 banner; Bethel panel includes Abraham (Gen 12:8). **Deviation:** 1 Kings 8:27 opening clause ("But will God indeed dwell on the earth?") omitted — negation retained; recorded |
| `image17_v2.png` | image17.jpg | 3,306,923 | `ec281ef7df5e9d06…` | PASS: verbatim label "Ark of Salvation is an illustrative analogy, not a formal biblical title for Christ"; comparison table; anchor-within-veil panel. **Cosmetic:** single chain meets anchor's lower shank, not top ring (artistic; supplier manifest disclosed it) |

**Acceptance:** David George, 2026-12-19 (intake + verification authorisation message; files inspected by agent against the approved specifications before registration). Originals image12/13/15/16/17.jpg and the approved R8 panorama (`epilogue-panorama-rod-dove_v1.png`) unchanged — checksums in `sources.ts` inventory. Remaining open: front matter (E.5, David's acceptance), plate 10 polish + R9 (deferred aesthetic).

## Intake record — plate 06 corrected edition v3 (2026-12-20, FINAL-005 §3)

Source: `C:\Users\David\Downloads\06_The_Dwelling_of_God_v3.png`, supplied by David George.

| File (intaken) | Supersedes | Bytes | sha256 | Inspection verdict (agent, full resolution) |
|---|---|---|---|---|
| `image16_v3.png` | image16_v2.png (preserved; which superseded image16.jpg, preserved) | 3,036,427 | `d71df7141bc6df68c59d910274ab91bfc45f1766d9a28a51c2d19d4f56db79dd` | PASS vs E.4 spec: Solomon's Temple quotation now verbatim KJV "the heaven and heaven of heavens cannot contain thee" (1 Kings 8:27) — v2 read "Heaven and the heaven of heavens…"; "A fixed earthly sanctuary" heading, eight-stage progression, Revelation 21:22 banner retained. **Residual deviation:** opening clause "But will God indeed dwell on the earth?" still omitted — partial quotation with attribution, negation intact; referred for authorial judgement |

Thumbnail `thumb_image16_v3.jpg` (420×236, sha256 `0350b84ceaf9b22bd61b9839ba262d7ebcb503700512654e8c6711ccec5905c6`). Registered: `sources.ts` inventory, `resource-files.ts` thumbnail list, `gallery.ts` plate 06 entry (approved/approved, provenance with checksum), `chapters/dwelling-of-god.ts` illustration record (approved). Gallery/tests updated (superseded list now includes image16_v2.png; thumbnail count 18). Exact spec-vs-file wording: `e9-deviation-verification.md`.
