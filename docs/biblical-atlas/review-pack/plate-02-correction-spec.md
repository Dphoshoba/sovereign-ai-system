# Plate 02 Correction Specification & Intake Requirements (EV-ATLAS-06R AUTH-001 §3)

**Decision:** corrected edition REQUIRED — David George, 2026-12-17 (`review-decisions.md`). **Neither correction closes before inspection of the replacement.**

## Original (preserved, never overwritten)

`content/biblical-atlas/artwork/image12.jpg` — jpeg, 1672×941 px, 889,809 bytes, sha256 `4fb119d797232fdc…` (full value in `resource-inventory.md` facts / gallery inventory). Thumbnail `thumb_image12.jpg` derives from it.

## Correction requirements (all five, from the authorial decision)

1. **Remove unsupported genetic claims** — no chromosome counts or genetic-mechanism statements anywhere in the plate lettering (`corr-chromosome-claims`).
2. **Label the maternal-line interpretation** — Luke 3 via Mary presented as *traditional interpretation*, not explicit Scripture (`corr-luke-traditional-reading`).
3. **Include Mary in the selected milestone presentation** — the eleven-name sequence Eve → Seth → Noah → Shem → Abraham → Isaac → Jacob → Judah → David → **Mary** → Jesus Christ (aligns with the corrected dataset, TR01-C01).
4. **Verify all embedded Scripture references** — every lettered reference range-checked against the KJV versification fixture (`audit_resource_refs.py` / V1 audit applies to the replacement on intake).
5. **Maintain high-contrast lettering** — WCAG-AA-consistent contrast for all text in the artwork.

## Intake requirements (when the actual replacement file is supplied)

Import ONLY the real file — never fabricated or agent-generated artwork:

1. Verify bytes (file opens, format declared matches actual).
2. Compute sha256; record dimensions + byte size.
3. Record provenance: supplied by David George, date, supersedes `image12.jpg` (original retained; relationship recorded in the gallery inventory).
4. Assign version: new asset id (e.g. `image12-v2.jpg`) — new `fileId` + generated facts; NEVER overwrite the original.
5. Associate with chapter 02 + plate 02 record; regenerate thumbnail.
6. Preserve protected delivery (artwork route allowlist gains the new file; auth unchanged).
7. Register as `pending-review` — the replacement itself requires the reviewer's inspection before either correction entry closes.

## Closure conditions

`corr-chromosome-claims` and `corr-luke-traditional-reading` close only when: replacement imported per above **and** David George records inspection + acceptance with identity/timestamp. Front-matter proof (`corr-front-lettering-review`) remains open — decision deferred until actual visual inspection.
