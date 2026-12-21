# Panoramic Master Artwork — "The Rod of His Strength and the Ark of Salvation"

**State:** specification complete · **no actual artwork exists in the repository** (searched: artwork/, resources/, posters/, presentations/ — absent) · no draft generated this milestone · import only the actual supplied or accepted file. The previously created Rod & Dove artwork is **not available as a file** — nothing integrated, nothing claimed.

## Required composition (M03, verbatim requirements mapped to layout zones)

Canvas: landscape 16:9 (print 300 dpi A2-equivalent + screen 1920×1080 export). Brand palette: deep navy `#0B1930`, gold `#D4AF37`, cream `#FFF8E7`, dark text `#111827`, white `#FFFFFF`. Reverent, cinematic, gold-and-deep-blue treatment. **No lettering inside the artwork** (all captions added in layout post-production to satisfy the no-misspelling/no-invented-quotation standards).

| Zone | Element |
|---|---|
| Upper-centre | Heavenly Zion radiant with divine glory; Christ enthroned as King **and** everlasting High Priest (crown + priestly robe), arms extended in blessing |
| Upper-centre→mid | A majestic white dove (Holy Spirit) prominent **above and before** the rod — larger luminance than any other secondary element |
| Mid, diagonal | The mighty rod of royal authority extending from Zion towards the earth (Psalm 110:2) — gold light-beam form, not a literal staff held downward |
| Mid-right | The heavenly veil (purple, parted); the anchor secured **entirely within** the veil (chain contained inside the veil zone), Hebrews 6:19–20 |
| Mid-right→lower-right | Visible connection (light-thread) between the anchor and the Ark below |
| Lower half | A massive ark on the fallen world's stormy sea; humanity being liberated from the water and entering the ark's open door (refuge) |
| Sea | Sin and its consequences integrated into the sea (darkness, broken chains, skull-and-bone motifs subdued, no gore) |
| Lower band | Nations and kings beneath Christ's sovereign authority (small crowned figures looking up); willing people serving (Psalm 110:3) — voluntary postures, no coercion imagery |
| Light logic | All light originates from Zion/Christ; the dove carries the brightest secondary glow |

## Production-ready prompt (text-to-image, lettering-free)

> Reverent cinematic theological panorama, 16:9, deep navy and gold palette (#0B1930, #D4AF37, #FFF8E7). Upper centre: radiant heavenly Zion in divine glory; Jesus Christ enthroned as King and everlasting High Priest, crowned, robed, arms extended in blessing. A majestic luminous white dove — the Holy Spirit as a divine Person — prominent above and before a mighty golden rod of royal authority extending diagonally from Zion toward the earth. Mid-right: a parted purple heavenly veil with a golden anchor secured entirely inside the veil, a thin thread of light connecting the anchor downward to a massive wooden ark. Lower half: the ark afloat on a stormy dark sea that embodies sin and its consequences (subdued darkness, broken chains); liberated people climbing from the water into the ark's open glowing door. Lower band: small crowned kings and nations looking upward in submission; willing servants walking toward the ark voluntarily. All illumination flows from Zion and Christ; the dove carries the brightest secondary light. Painterly, reverent, no text, no lettering, no watermark.

Negative prompt: text, letters, words, captions, watermark, signature, gore, cartoon style, modern clothing.

## Exact layout specification (for compositor / human artist)

Grid: 3×3 rule-of-thirds; Zion+Christ at (0.5, 0.18); dove at (0.52, 0.34) size ≥ 8% canvas height; rod axis from (0.5, 0.3) to (0.78, 0.72); veil rectangle (0.62–0.86, 0.30–0.62) with anchor centroid inside (0.74, 0.46); ark hull (0.30–0.70, 0.72–0.92); sea horizon at y=0.68; nations band y=0.94–0.99. Caption slots (post-production, cream #FFF8E7 on navy #0B1930, ≥ 4.5:1 contrast): title top-left; Psalm 110:1–7 reference bottom-left; Hebrews 6:19–20 beside veil; Genesis 6–9 / 1 Peter 3:20–21 beside ark.

## Acceptance path

1. Candidate produced (AI draft or commissioned artwork) → labelled **draft**, stored under `review-pack/artwork-drafts/` (never `content/biblical-atlas/artwork/`).
2. David George visual inspection against this spec + visual standards.
3. On acceptance: import via `import_resources.py` as new asset with provenance (generator/commissioner, date, sha256), register in gallery inventory, associate with epilogue explorer; corrections/decisions recorded in `review-decisions.md`.

A production-ready prompt is **not** a completed illustration; this document completes the specification state only.
