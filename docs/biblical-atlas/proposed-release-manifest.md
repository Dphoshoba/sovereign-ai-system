# Biblical Atlas — Proposed Release Manifest (EV-ATLAS-06 §11)

**Status: PROPOSAL — nothing is approved.** Every candidate below is `draft`/`unverified` and fail-closed blocked by `atlasChapterBlockReason` / registry states. This manifest becomes the release scope only after the human approvals listed in `release-blockers.md` are recorded. The ten canonical chapters stay intact; the epilogue is registered separately.

## 1. Teaching chapters (candidates — 10, canonical order intact)

| Seq | Chapter | Slug | Blocking state |
|---|---|---|---|
| 01 | The Master Timeline | master-timeline | editorial unapproved · scripture unverified · artwork pending-review |
| 02 | The Promised Seed | promised-seed | + artwork **corrections-required** (chromosome claims, Luke labelling) |
| 03 | The Covenants of God | covenants-of-god | artwork pending-review (Moses/Aaron correction open) + elided-ref flag |
| 04 | The Blood | the-blood | artwork pending-review (ram correction open) |
| 05 | The Priesthood | priesthood | artwork pending-review (anchor-in-veil correction open) |
| 06 | The Dwelling of God | dwelling-of-god | artwork pending-review (temple correction open) |
| 07 | Salvation | salvation | artwork pending-review |
| 08 | The Kingdom of God | kingdom-of-god | artwork pending-review (sovereignty correction open); title variance recorded |
| 09 | Paradise Lost to Paradise Restored | paradise-restored | artwork pending-review (sun/moon correction open) |
| 10 | Jesus Christ — The Centre | jesus-christ-the-centre | artwork pending-review (sacrifice-distinction correction open) |

## 2. Explorers (candidates)

Timeline · Genealogies (Matthew/Luke/milestones) · Covenants · Six thematic explorers (blood, priesthood, dwelling, salvation, kingdom, paradise) — all draft/unverified, machine gates PASS, human verification pending.

**Registered separately:** *The Rod of His Strength — From Heavenly Zion to the Nations of the Earth* (concluding epilogue, never inside the canonical registry — test-enforced).

## 3. Artwork

**Approved artwork: NONE.** 11 plates: 1 `corrections-required` (plate 02), 10 `pending-review`; 10 open corrections assigned to David George (pending confirmation). Front-matter proof excluded from chapter content. Corrected editions, when produced, are new assets with supersedes relationships — originals preserved.

## 4. Downloadable resources (candidates — 29 file-backed, editor-gated)

Books/manuscripts: master docx, master PDF, teaching-atlas PDF · Workbooks: docx + PDF · Presentations: master 108-slide pptx, ten-presentations zip, atlas-master zip (duplicate-content, kept for completeness) · Posters: ten-posters zip · Chapter resources: 10 posters + 10 presentations individually. All checksum-verified; availability `pending-review`; publication eligibility `false`.

## 5. Resources intentionally deferred (explicit, submitted for authorial approval)

| Resource | Deferral reason |
|---|---|
| `atlas-master-zip` (Biblical_Teaching_Atlas_Master.zip) | content byte-identical to master-pptx; propose **defer from any public release** (editor download retained) — DG approval required |
| Editorial Draft docx & Expanded Illustrated Review docx (35 MB) | provenance-only source documents, external archive; never delivery resources |
| Scripture index standalone download | awaits scripture verification (manifest note since Phase 01) |

## 6. Editorially blocked resources

All 29 + 4 interactive tools are blocked from PUBLIC exposure by draft state; none is blocked from editor review. Plates 02–10 + front proof blocked from any publication by open corrections (guard-enforced).

## 7. Missing resources (honest `missing` states — never fabricated)

Epilogue collection: concluding manuscript · cinematic master illustration (Rod & Dove artwork **not yet supplied** — import only after actual file + checksum) · high-contrast poster · dedicated PowerPoint · documentary episode. (Interactive diagram exists in-app.)

## 8. Required public navigation changes (at release, not before)

1. Add "Biblical Atlas" entry to the public site nav/footer (currently absent by design — atlas is editor-gated).
2. Promote atlas layout: remove `noindex` + editor redirect **per approved surface only** — the guard flips per record, navigation flips once any surface is public.
3. Public routes keep `/biblical-atlas/*` structure; download endpoints stay auth-brokered (approved resources move to the public bucket per `resource-delivery-architecture.md` only after approval).
4. Sitemap inclusion only for surfaces whose records are approved (no sitemap file exists today).

**Release recommendation: HOLD** — see `release-blockers.md`.
