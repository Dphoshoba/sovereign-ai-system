# Consolidated Draft Resource Collection — Report v0 (EV-ATLAS-FINAL-001 M04)

**Status: DRAFT CANDIDATE COLLECTION — pending authorial review. Not final. Unapproved theological refinements are NOT represented as final anywhere in this collection.** Production HOLD. Originals in `content/biblical-atlas/resources/` untouched (checksums unchanged; candidates live outside the served inventory).

## What v0 contains (`resource-candidates/v0/epilogue/`, manifest with sha256 per file)

**R8 update (2026-12-18):** the approved master panorama (`epilogue-panorama-rod-dove_v1.png`, sha256 `1d58439bd3919e1b…`) is now **embedded** in all four candidate documents (replacing the artwork placeholders); the manifest records the artwork sha256 alongside the source-module sha256. Documents remain DRAFT — PENDING REVIEW (theological text decisions outstanding); the embedded artwork itself is authorially approved.

| File | Asset-request item | Content |
|---|---|---|
| `E11_The_Rod_of_His_Strength_Companion_Study.docx` | R12 | Study-session compilation of the verified in-app epilogue teaching (13 entries + threefold table + safeguards verbatim + scripture lists + provenance). **No study questions invented** — manuscript-derived questions await the author. |
| `E11_The_Rod_of_His_Strength_Teaching_Manuscript.docx` | R13 | Document form of the complete epilogue teaching text (same verified source; flowing layout). |
| `E11_The_Rod_of_His_Strength_poster_DRAFT.pdf` | R10 draft | A3 brand-palette text poster with **artwork placeholder** (blocked by R8 for the final edition). |
| `E11_The_Rod_of_His_Strength_presentation_DRAFT.pptx` | R11 draft | 21-slide deck (title, artwork placeholder, safeguards, threefold table, one slide per entry, SDG close), watermark DRAFT on every slide. |
| `approved-changes-compilation.md` | regeneration input | Every approved/objective wording change (AUTH-001, AUTH-002 F01 pair, M02-F01…F11) extracted verbatim from the cumulative ledger — the single actionable input for the coordinated master regeneration. |

Generator: `scripts/atlas/build_candidate_docs.py` (deterministic; source module sha256 recorded in `manifest.json`). Read-back verification: DOCX headings/entries/safeguards/tables asserted, PPTX slide count asserted, PDF structure asserted, manifest checksums asserted — all passed.

## What v0 does NOT contain (and why)

- **Regenerated master book / workbook / ten posters / ten presentations.** Policy (AUTH-002 §2): ONE coordinated regeneration after all seven batches are decided — not per-batch regenerations. Batches 2–7 decisions land at M09. The compilation above is the prepared input so that regeneration is a single deterministic pass.
- **Final epilogue poster/deck artwork** — blocked by R8 (panoramic master artwork does not exist; spec + prompt ready).
- **Documentary** — brief + script only, at M04-final; production is David's release-scope decision (§2.2).
- **PDF editions of the two epilogue DOCX files** — DOCX→PDF conversion needs pandoc/LibreOffice (absent); deferred to the coordinated regeneration or supplied on request.

## Final regeneration plan (post-M09, single coordinated pass)

1. Apply `approved-changes-compilation.md` + all M09 decisions to master manuscript text (with author's confirmation of the resulting wording).
2. Regenerate workbook (+ epilogue session), ten posters (+ epilogue poster with accepted artwork), ten presentations (+ epilogue deck), master book documents — deterministic scripts, version-stamped filenames (`v2`), never overwriting v1 originals.
3. Per-file governance: bytes, sha256, provenance, version, status (`draft` → `authorially-approved` on decision); import via `import_resources.py` conventions; reconciliation ledger rows per resource.
