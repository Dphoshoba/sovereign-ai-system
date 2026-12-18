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
