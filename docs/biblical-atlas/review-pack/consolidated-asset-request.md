# Consolidated Asset Request (EV-ATLAS-FINAL-001 M03, instruction §4)

**One actionable list of every missing actual file.** Nothing below exists in the repository (verified by search, 2026-12-18). Intake for any supplied file: `scripts/atlas/import_resources.py` governance — real bytes, sha256, dimensions/format verification, provenance record, `pending-review` status, new asset + supersedes relationship where it replaces an original. **No agent may substitute generated content for these without David George's explicit acceptance of the draft route per item.**

| # | Asset | Spec / source of truth | Format | Blocked by |
|---|---|---|---|---|
| R1 | Plate 02 corrected edition | `plate-02-correction-spec.md` (decision 2026-12-17) | JPEG ≥1672×941, print 300 dpi | actual file supply |
| R2 | Plate 06 corrected edition | `artwork-correction-specs.md` §Plate 06 | same | actual file supply |
| R3 | Front-matter relettered proof | `artwork-correction-specs.md` §Front matter | PNG ≥1536×1024 | David's deferred visual decision |
| R4 | Plate 03 corrected edition (Eden-as-context relabel) | specs §Conditional | same | M09 reviewer decision |
| R5 | Plate 05 corrected edition (chain/King lettering) | specs §Conditional | same | M09 reviewer decision |
| R6 | Plate 07 corrected edition (explicit analogy label) | specs §Conditional | same | M09 reviewer decision |
| R7 | Plate 10 corrected edition (once-for-all explicitness) | specs §Conditional | same | M09 reviewer decision |
| R8 | Panoramic master artwork "The Rod of His Strength and the Ark of Salvation" | `panoramic-rod-dove-spec.md` (composition, prompt, layout grid) | 16:9 ≥3840×2160 + print | actual file or accepted draft route |
| R9 | Rod & Dove cinematic artwork (epilogue standalone) | same spec (single-subject crop variant) | 16:9 + 4:5 | R8 or separate commission |
| R10 | Epilogue illustrated poster ("The Rod of His Strength") | M04 §5; poster set convention `posters/01…10` | PDF print-ready | R8 artwork |
| R11 | Epilogue PowerPoint presentation | M04 §5; deck convention `presentations/01…10` | PPTX | R8 artwork |
| R12 | Epilogue companion Bible-study session (workbook chapter) | M04 §5; workbook convention | DOCX + PDF | none (text exists in epilogue explorer; document generation at M04) |
| R13 | Comprehensive epilogue teaching manuscript (document form) | M04 §5 | DOCX + PDF | none (text exists; document generation at M04) |
| R14 | Documentary production brief + script | M04 §6 (deliverable = brief/script only) | MD/DOCX | none — production itself is a separate release-scope decision (M09 §F) |

**Not requested (present and adequate):** plates 01, 04, 08, 09 (inspection evidence satisfies requirements); all ten canonical posters/decks/workbook/master book binaries (regeneration, not new assets, at M04); interactive epilogue explorer (in-app).

**Cost/authority note:** commissioning external artists or paid generation credits requires David George's authorisation (§2.2). AI draft generation via the connected image tooling is authorised for **drafts only** (§2.1) and produces candidates in `review-pack/artwork-drafts/`, never content assets.
