# Biblical Atlas — Genealogy Source Register (EV-ATLAS-03)

**Datasets:** `content/biblical-atlas/genealogies/{matthew-1.ts, luke-3.ts, milestones.ts}` — all `draft` / `unverified`.
**Generator:** `scripts/atlas/build_genealogies.py` (re-runnable; git diff = reconciliation).
**Snapshots (committed):** `content/biblical-atlas/sources/kjv/` — the datasets are parsed from these files only, and an automated test re-parses the snapshots and asserts the datasets match name-for-name in order.

| Snapshot | Source | Retrieved (UTC) | SHA-256 |
|---|---|---|---|
| `matthew-1_1-17-kjv.json` | bible-api.com `matthew+1:1-17?translation=kjv` — King James Version | 2026-12-16T14:04:12Z | `cfb78d9be325d2d857914a583eb203b9f17ec2bc3d5d4577c1d4905a37dd25ad` |
| `luke-3_23-38-kjv.json` | bible-api.com `luke+3:23-38?translation=kjv` — King James Version | 2026-12-16T14:04:12Z | `a99ffe59d81d308d2488be731f6d8ee85f9005d6538c4db179fa5d7f36b26d2a` |

## Dataset 1 — Matthew 1:1–17 (complete record of the passage)

- **41 persons**, Abraham → Jesus, in exact KJV order (test-verified against the snapshot).
- Three sets per Matthew 1:17 (`set-1-abraham-to-david` 14 named; `set-2-david-to-carrying-away` Solomon→Jechonias; `set-3-carrying-away-to-christ` Salathiel→Jesus). The 3×14 count treats David and Jechonias as anchors of adjacent sets; no person was added or removed to force the count.
- **Omission note (flagged):** the KJV moves directly from Joram to Ozias (Matthew 1:8–9); 2 Kings 8:25; 11:2; 14:1 record Ahaziah, Joash and Amaziah between them. The genealogy is selective — the UI never presents consecutive-generation implications.
- Scripture's own qualifiers preserved as node notes: "and his brethren" (Judas, Jechonias), "of Thamar", "of Rachab", "of Ruth", "of her that had been the wife of Urias", "'the husband of Mary'", "of whom was born Jesus, who is called Christ".

## Dataset 2 — Luke 3:23–38 (complete record of the passage)

- **76 nodes**: Jesus (subject, position 0, not part of the son-of chain) + **75 named ancestors** Joseph → Adam, exact KJV order (test-verified).
- Luke's qualified sonship wording preserved verbatim on Jesus and Joseph: "being (as was supposed) the son of Joseph, which was the son of Heli".
- Terminus: Adam's node carries "'which was the son of God' (Luke 3:38)"; "God" is not rendered as a person node.
- Parentage direction is the reverse of Matthew's presentation: in Luke each man is "the son of" the **next** entry — encoded as `parentId` pointing forward in the list (test-verified).
- Duplicate names (Joseph ×4 incl. position 1, Mattathias ×2, Melchi ×2, Matthat ×2, Levi ×2, Juda ×2, Cainan ×2) are distinct individuals, disambiguated by position-scoped ids (`luke-07-joseph` vs `luke-16-joseph`).

## Dataset 3 — Selected redemptive lineage milestones (NOT a complete genealogy)

- 10 milestones in the master manuscript's chapter 02 progression order: Eve → Seth → Noah → Shem → Abraham → Isaac → Jacob → Judah → David → Jesus Christ.
- Provenance: sequence from the manuscript (sha256 `aa2a5eda30489a46…`); scripture references and significance lines **newly developed** from the cited passages for EV-ATLAS-03 — draft, unverified.
- **No parentage is asserted** between milestones (`parentId: null` throughout); labelled "selected milestones, not consecutive generations" everywhere it renders.
- No biographical content beyond the cited text (EV-ATLAS-03 §6).

## Matthew/Luke comparison rules (test-verified)

1. **Shared segment** Abraham → David: aligned **positionally** (Matthew 1–14 vs Luke 55→42), 14 pairs, zero mismatches. Judas (Matthew) / Juda (Luke) recorded as a KJV spelling variant of the same aligned person.
2. **Same persons:** Joseph (fathers recorded differ: Jacob vs Heli) and Jesus. The maternal-line reading of Luke is rendered **as a traditional interpretation, never as the text's statement**; Luke's wording is never glossed as literally "son-in-law".
3. **Name collisions — NOT equated:** Salathiel, Zorobabel, Eliakim appear in both lists with different recorded parentage and line position; the comparison flags them for editorial review and excludes them from shared-ancestor highlighting.
4. Branch distinctness: Solomon appears only in Matthew; Nathan only in Luke (test-verified).

## Safeguards (EV-ATLAS-03 §7)

- Incarnation presented per Luke 1:34–35, John 1:14, Hebrews 10:5–10; **no chromosome or blood-analysis claims anywhere** in the datasets.
- Both datasets are draft: unreachable anonymously (307 → login), absent from metadata/sitemaps, no download links.
