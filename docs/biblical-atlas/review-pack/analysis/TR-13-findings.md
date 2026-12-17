# TR-13 — Paradise restored · REVIEW FINDINGS (analysis only)

**Prepared:** 2026-12-18 (ACDT) · **Analyst:** automated review subagent · **Status of content:** draft/unverified · **Programme:** production HOLD
**Decision owner:** David George (designated authorial reviewer — assignment pending explicit confirmation). This file records NO approval; the pack decision block remains open.
**Sources examined:** `content/biblical-atlas/chapters/paradise-restored.ts` (sha256/16 `ae033bf8fd583dab` — MATCHES pack) · `content/biblical-atlas/explorers/paradise.ts` (sha256/16 `0798e3de0b867ac9` — MATCHES pack) · pack `TR-13-paradise-restored.md` · `manuscript-excerpts.json` (area TR-13, keyword "paradise").
**KJV source:** bible-api.com `?translation=kjv`, cached `/tmp/kjv-cache-c.json`, fetched 2026-12-18.

Boundary check summary: TR-13 boundary HOLDS — Genesis→Revelation progression culminating in new creation and everlasting fellowship with God (progression "From first paradise to last"; `paradise-presence-restored`; table row 10). Revelation 21:23 sun/moon safeguard implemented precisely (needlessness ≠ annihilation), matching open correction corr-sun-moon-no-need. No violations found.

## Quotation verification

Pack↔module verbatim spot-checks (exact substring, ≥3 required): 5/5 OK — 'behold, I make all things new' sentence, "had no need of the sun…" safeguard sentence, marriage disclaimer sentence, "final city exceeds a simple return to Eden" (chapter, curly form), "Dust thou art…" table phrase.

| # | Quoted/near-quoted text (as implemented) | Cited ref | KJV | Verdict |
|---|---|---|---|---|
| Q09 | 'behold, I make all things new' (`paradise-creation-and-new-creation`) | Revelation 21:5 | "…and said unto me, Write: for these words are true and faithful. … Behold, I make all things new." (v5) | **EXACT** |
| Q10 | 'had no need of the sun, neither of the moon, to shine in it' (`paradise-light-and-life`) | Revelation 21:23 | "And the city had no need of the sun, neither of the moon, to shine in it: for the glory of God did lighten it, and the Lamb is the light thereof." | **EXACT** |
| Q11 | "Dust thou art, and unto dust shalt thou return" (table row 9) | Genesis 3:19 | "…for dust thou art, and unto dust shalt thou return." | **EXACT** (leading "for" elided; unquoted cell) |
| Q12 | "There shall be no more curse" (table row 8) | Revelation 22:3 | "And there shall be no more curse…" | **EXACT** |
| Q13 | "A river went out of Eden" (table row 5) | Genesis 2:10 | "And a river went out of Eden to water the garden…" | **EXACT** |
| Q14 | "A pure river of water of life" (table row 5) | Revelation 22:1 | "And he shewed me a pure river of water of life, clear as crystal…" | **EXACT** |
| Q15 | "That old serpent, the Devil" (table row 7) | Revelation 20:2 | "…the dragon, that old serpent, which is the Devil, and Satan…" | **EXACT** (elision-only: "which is" dropped; unquoted cell) |
| Q16 | "The tabernacle of God is with men" (table row 10) | Revelation 21:3 | "Behold, the tabernacle of God is with men…" | **EXACT** |
| Q17 | "they shall see His face" (table row 10) | Revelation 22:4 | "And they shall see his face…" | **EXACT** |
| Q18 | "the glory of God lightens it, and the Lamb is its light" (table row 2, unquoted) | Revelation 21:23; 22:5 | "…for the glory of God **did lighten** it, and the Lamb is **the light thereof**." | **MINOR-VARIANCE** — modernised verbs/pronoun in a descriptive cell that closely tracks KJV; low severity |
| Q19 | "The redeemed reign for ever and ever" (table row 3, unquoted) | Revelation 22:5 | "…and **they shall** reign for ever and ever." | **MINOR-VARIANCE** — subject/tense recast in descriptive cell; content supported |
| — | "God dwells with His people, wipes away tears and makes all things new" (chapter §The presence restored; explorer) | Revelation 21:3-5 | v3–5 as above | Paraphrase — content supported |
| — | "leaves for the healing of the nations" (table row 4) | Revelation 22:2 | "…and the leaves of the tree were for the healing of the nations." | **EXACT** (condensed, unquoted) |
| — | "In the midst of the garden" (table row 4) | Genesis 2:9 | "…the tree of life also in the midst of the garden…" | **EXACT** (phrase) |
| — | "no more death" (table row 9) | Revelation 21:4 | "…and there shall be no more death…" | **EXACT** (phrase) |

No MISMATCH; no UNVERIFIABLE quotations in this area.

## Contextual relevance (load-bearing references)

1. **Revelation 21:23** — the corr-sun-moon-no-need safeguard turns on exact wording; the module quotes the "no need" clause verbatim and explicitly denies the annihilation reading ("not that these celestial bodies necessarily cease to exist"). Precise, on point. (Revelation 21:1; 22:5 — "there shall be no night there; and they need no candle, neither light of the sun" — is consistent with needlessness language.)
2. **Romans 8:19-23** (`paradise-creation-and-new-creation` support ref) — creation groaning/ deliverance from corruption underwrites "Redemption culminates not merely in escape from the world but in God's promised renewal". Directly on point; the strongest biblical warrant for the renewal-not-escape thesis.
3. **Genesis 2:10 ↔ Revelation 22:1** (river parallel) — verbal parallel is explicit in both texts ("a river went out of Eden" / "a pure river of water of life"); labelling it "Explicit textual parallel" is fair.
4. **Genesis 2:24 ↔ Revelation 19:7; 21:2, 9** (marriage parallel) — no shared vocabulary mandates the link; it is correctly labelled "Illustrative theological connection" in the Kind column and disclaimed in the entry body ("not a claim that Eden's marriage is a formal prophecy"). Fair, not stretched.
5. **Revelation 20:2, 10, 14; 22:3** (serpent/curse/death defeat) — the Genesis 3 tragedy reversed point-by-point; all cited texts say what the table says. On point.

No stretched uses identified in TR-13.

## Classification audit

| Item | Classification | Assessment |
|---|---|---|
| `paradise-creation-and-new-creation` | explicit-scripture | Renewal thesis sentence ("not merely in escape… but in God's promised renewal") is a theological framing beyond the bare texts, though supported by the cited Romans 8:19-23 + Revelation 21:5. Borderline; acceptable as-is — noted for reviewer. |
| `paradise-light-and-life` | explicit-scripture | Contains the interpretive precision note on 21:23 (a safeguard gloss, not synthesis). The "striking canonical parallel" sentence (river) is a typological observation inside an explicit-scripture entry — mild; the table's Kind column carries the real classification. Noted. |
| `paradise-marriage-and-dominion` | illustrative-typology | **Correct**, with in-body disclaimer. |
| `paradise-serpent-curse-death` | explicit-scripture | Appropriate; "These parallels illuminate the scope of redemption" is a mild gloss. |
| `paradise-presence-restored` | explicit-scripture | "The final city **exceeds** a simple return to Eden" is an interpretive comparison (unlabelled synthesis candidate, low severity — supported by 21:22-23; 22:3-4 which are cited). Listed, not resolved. |
| Ten-parallels comparison table | theological-interpretation + per-row "Kind" column (Explicit textual parallel / Illustrative theological connection) | **Correct and exemplary**; row 6 (Marriage) is the only "Illustrative theological connection" — matches the entry classification. |
| Chapter 09 §"Ten canonical parallels" | (no per-section classification in chapter schema) | In-body disclaimer present ("canonical teaching framework, not a claim that every detail of Eden is a direct prediction"). OK. |

Unlabelled-synthesis list for this area: (a) "exceeds a simple return to Eden" (paradise-presence-restored); (b) renewal-not-escape framing (paradise-creation-and-new-creation); (c) "striking canonical parallel" (paradise-light-and-life). All low severity; all partially covered by `qualifications[2]` ("The parallels are a canonical teaching framework…").

## Manuscript divergences

1. **Excerpt targeting failure** — both TR-13 excerpts (keyword "paradise") contain **chapter 01 (Master Timeline)** text only; the two blocks are **verbatim duplicates of each other**. No chapter 09 manuscript text appears anywhere in `manuscript-excerpts.json` (searched all areas). Consequently the pack's claim that the chapter-module text is "verbatim from the content modules" of manuscript origin **cannot be corroborated against the supplied excerpt evidence** — UNVERIFIABLE from excerpts (the module header attests importer generation from docx sha `aa2a5eda30489a46…`). Listed, not resolved.
2. **Explorer enrichments beyond chapter-module text** (all additive, provenance recorded; no contradictions): Revelation 21:5 quotation inserted in `paradise-creation-and-new-creation`; the 21:23 precision sentence added to `paradise-light-and-life` (provenance cites "plate 09 caption safeguard (EV-ATLAS-02 flag)"); marriage disclaimer added to `paradise-marriage-and-dominion`; "(Revelation 22:3-4)" added to `paradise-presence-restored`; Romans 8:19-23, Genesis 1:1, Revelation 21:1 support refs added.
3. **Chapter module vs explorer consistency** — chapter §"Marriage and dominion" lacks the explorer's illustrative-typology disclaimer ("Revelation 19 celebrates the marriage of the Lamb." with no qualifier). The disclaimer exists only in the explorer and table Kind column. Not a contradiction, but a reader of the chapter page alone gets the unqualified form. Listed.
4. **Revelation range inconsistency inside the chapter module** — `foundationalScriptures` says `"Revelation 21–22"` while §"Ten canonical parallels" `furtherReading` says `"Revelation 19–22"` (both importer-produced). The pack's Foundational Scripture list merges both. Listed as a consistency observation.

## Objective editorial defects

1. **Duplicate, off-target manuscript excerpts in the pack/excerpts file** — `docs/biblical-atlas/review-pack/manuscript-excerpts.json`, `areas["TR-13"]`: two identical excerpt objects (keyword "paradise"), both chapter-01 text. Exact duplicated string begins `"This reconstructed teaching manuscript preserves the earlier editorial edition…"`. The review pack reproduces both blocks (pack lines 156–202), giving zero chapter-09 evidence.
2. **Unquoted near-KJV phrasing in table cells** — `content/biblical-atlas/explorers/paradise.ts` row 2, exact string: `the glory of God lightens it, and the Lamb is its light` — tracks KJV closely enough to read as quotation ("did lighten it… the light thereof" are the KJV forms). Either quote exactly or mark as description.
3. **Dash-style inconsistency between paired modules** — chapter uses en dashes ("Revelation 21:3–5", "Genesis 1–3", "Revelation 20–22"), explorer uses hyphens ("Revelation 21:3-5", "Revelation 20-22"). Cosmetic; affects exact-substring comparisons and any string-keyed dedupe.
4. **Row 7 splice (minor)** — `paradise.ts` row 7 cell "That old serpent, the Devil" silently elides "which is" from Revelation 20:2 without quotation marks or ellipsis; acceptable as description, noted for quotation hygiene.

## PROPOSED refinements (pending review)

All items: **PROPOSED — PENDING REVIEW**. Nothing applied.

1. **PROPOSED — PENDING REVIEW.** Regenerate TR-13 manuscript excerpts with chapter-09-targeted keywords (e.g. "Eden", "tree of life", "new Jerusalem", "Paradise Lost") so the pack carries actual ch.09 evidence. Rationale: review packs must let the reviewer corroborate manuscript-origin text; current excerpts are duplicates of ch.01. Scripture basis: n/a (evidence-pack integrity).
2. **PROPOSED — PENDING REVIEW.** In `paradise.ts` table row 2, quote KJV exactly — "for the glory of God did lighten it, and the Lamb is the light thereof" — or reword as clear description ("God's glory gives it light; the Lamb is its lamp"). Rationale: quotation hygiene in a publication-governed atlas. Scripture basis: Revelation 21:23 (KJV).
3. **PROPOSED — PENDING REVIEW.** Mirror the marriage disclaimer into the chapter module §"Marriage and dominion" (e.g. "— an illustrative connection, not a formal prophecy"), matching the explorer. Rationale: chapter-page readers currently see the unqualified parallel. Scripture basis: Genesis 2:24; Revelation 19:7.
4. **PROPOSED — PENDING REVIEW.** Mark "The final city exceeds a simple return to Eden" as interpretation (or cite Revelation 21:22 — "the Lord God Almighty and the Lamb are the temple of it" — as the warrant inline). Rationale: classification consistency (explicit-scripture entry carrying a comparative judgment). Scripture basis: Revelation 21:22; 22:3-4.
5. **PROPOSED — PENDING REVIEW.** Normalise en-dash/hyphen reference style across chapter and explorer modules. Rationale: consistency; exact-match tooling. Low priority.

## Artwork & resources

- **Atlas plate 09 — Paradise Lost to Paradise Restored** (`image19.jpg`): real file EXISTS at `content/biblical-atlas/artwork/image19.jpg` (+ thumb); editor-gated API route only; `artworkState: "pending-review"`. Correction **corr-sun-moon-no-need OPEN** (`docs/biblical-atlas/artwork-correction-register.md` row 8; pack flag matches). Plate caption/alt embeds the safeguard ("Revelation 21:23 says the city has no need of sun or moon, not that these necessarily cease to exist") — consistent with the boundary and with `paradise.ts` qualifications[1].
- No content in this area presumes the missing epilogue deliverables (Rod & Dove cinematic artwork, panoramic illustration — not supplied; see TR-14).
- External resources (biblegateway.com, echoesandvisions.com) present and match manuscript.

## Evidence appendix (URLs + dates)

All KJV fetches via `https://bible-api.com/<ref>?translation=kjv`, UA `Mozilla/5.0 (X11; Linux x86_64) curl/8.0`, **fetched 2026-12-18**, cached `/tmp/kjv-cache-c.json` (analysis date 2026-12-18 07:02 ACDT):
- https://bible-api.com/genesis+1:1-5?translation=kjv · https://bible-api.com/genesis+2:9-10?translation=kjv
- https://bible-api.com/genesis+2:24?translation=kjv · https://bible-api.com/genesis+3:1-19?translation=kjv
- https://bible-api.com/romans+8:19-23?translation=kjv
- https://bible-api.com/revelation+19:7?translation=kjv · https://bible-api.com/revelation+20:1-6?translation=kjv
- https://bible-api.com/revelation+20:10?translation=kjv · https://bible-api.com/revelation+20:14?translation=kjv
- https://bible-api.com/revelation+21:1-8?translation=kjv · https://bible-api.com/revelation+21:22-23?translation=kjv
- https://bible-api.com/revelation+22:1-5?translation=kjv · https://bible-api.com/revelation+22:14?translation=kjv
- Repo evidence: `content/biblical-atlas/explorers/paradise.ts` (lines 37–55 table, 57–117 entries, 127–131 qualifications); `content/biblical-atlas/chapters/paradise-restored.ts` (lines 13–22, 23–63, 65–73); pack `TR-13-paradise-restored.md` (lines 5–27, 155–209); `manuscript-excerpts.json` areas.TR-13 (two duplicate ch.01 excerpts); `docs/biblical-atlas/artwork-correction-register.md` (row 8); file existence: `content/biblical-atlas/artwork/image19.jpg` (find, 2026-12-18).
- Verification method: normalised substring matching (punctuation/capitalisation/elision ignored), scripts/results `/home/david/.hermes/cache/scratch/kjv_check2.py`, `/tmp/kjv-verify-c.json`; checksums sha256/16 all MATCH.
