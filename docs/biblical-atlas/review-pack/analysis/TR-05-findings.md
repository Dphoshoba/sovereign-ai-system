# TR-05 — Former sacrifices and Christ's perfect sacrifice — ANALYSIS FINDINGS

**Prepared by:** agent (analysis only — no content edited; no approval recorded)
**Decision owner:** David George (human reviewer). All content remains draft/unverified; programme under production HOLD.
**Date of analysis:** 2026-12-17 (UTC) / 2026-12-18 (ACDT)
**Pack:** `docs/biblical-atlas/review-pack/TR-05-former-sacrifices-and-christ-s-perfect-sacrifice.md`
**Source modules opened:** `content/biblical-atlas/chapters/the-blood.ts` · `content/biblical-atlas/explorers/blood.ts`
**Integrity:** pack checksums recomputed — `the-blood.ts` `9ca6bc2901c14a89` = pack ✓; `explorers/blood.ts` `de0cbddc0ff6dc3b` = pack ✓.
**Pack↔module verbatim spot-checks (exact substring, 5/5 pass):**
1. "Leviticus 17:11 connects blood with life and the altar." — pack ✓ / ch4 ✓ / blood.ts ✓
2. "Abraham offered the ram provided in place of Isaac (Genesis 22:13), not a lamb." — pack ✓ / ch4 ✓
3. "the Hebrew term kaphar has a wider semantic range" — pack ✓ / ch4 ✓ / blood.ts ✓
4. "Abel's offering by faith (Hebrews 11:4) is distinct from his own blood crying from the ground (Genesis 4:10)." — pack ✓ / ch4 ✓ / blood.ts ✓
5. "Not every offering involved blood; Leviticus 5:11–13 provides a flour exception" — pack ✓ / ch4 ✓ (blood.ts adds "for the very poor")

## Quotation verification

Method: each quoted string normalised (case, punctuation, elision markers ignored) and tested for verbatim presence in the fetched KJV. Elision "…" handled by verifying each side-segment appears in order. Verdict key: EXACT / MINOR-VARIANCE (describe) / MISMATCH (describe) / UNVERIFIABLE (why).

| # | Location | Ref | Quoted text (as implemented) | Fetched KJV | Verdict |
|---|---|---|---|---|---|
| 1 | blood.ts blood-life-in-the-blood.body | Leviticus 17:11 | "the life of the flesh is in the blood**…** it is the blood that maketh an atonement for the soul." | "For **the life of the flesh is in the blood**: and I have given it to you upon the altar to make an atonement for your souls: for **it is the blood that maketh an atonement for the soul**." | **EXACT** (elision "…" correctly marks the omitted middle clause; both segments verbatim) |
| 2 | blood.ts blood-abrahams-ram.body | Genesis 22:13 | "Abraham lifted up his eyes, and looked, and behold behind him a ram caught in a thicket by his horns" | "And **Abraham lifted up his eyes, and looked, and behold behind him a ram caught in a thicket by his horns**: and Abraham went and took the ram…" | **EXACT** (partial; drops leading "And") |
| 3 | blood.ts blood-passover-and-covenant.body | 1 Corinthians 5:7 | "Christ our passover is sacrificed for us" | "For even **Christ our passover is sacrificed for us**:" | **EXACT** (partial) |
| 4 | blood.ts seven-provisions Forgiveness.note | Ephesians 1:7 | "In whom we have redemption through his blood, the forgiveness of sins." | "**In whom we have redemption through his blood, the forgiveness of sins**, according to the riches of his grace;" | **EXACT** (partial) |
| 5 | blood.ts seven-provisions Justification.note | Romans 5:9 | "Being justified by his blood, we shall be saved from wrath through him." | "Much more then, being **now** justified by his blood, we shall be saved from wrath through him." | **MINOR-VARIANCE** — KJV reads "being **now** justified"; the note drops "now" (no ellipsis). Also drops leading "Much more then". |
| 6 | blood.ts seven-provisions Cleansing.note | 1 John 1:7 | "The blood of Jesus Christ his Son cleanseth us from all sin." | "…and **the blood of Jesus Christ his Son cleanseth us from all sin**." | **EXACT** (partial) |
| 7 | blood.ts seven-provisions Reconciliation.note | Colossians 1:20-22 | "Having made peace through the blood of his cross." | "And, **having made peace through the blood of his cross**, by him to reconcile all things unto himself…" | **EXACT** (partial) |
| 8 | blood.ts seven-provisions Sanctification.note | Hebrews 13:12 | "That he might sanctify the people with his own blood." | "Wherefore Jesus also, **that he might sanctify the people with his own blood**, suffered without the gate." | **EXACT** (partial) |
| 9 | blood.ts seven-provisions Access.note | Hebrews 10:19-22 | "Boldness to enter into the holiest by the blood of Jesus." | "Having therefore, brethren, **boldness to enter into the holiest by the blood of Jesus**," | **EXACT** (partial) |
| 10 | blood.ts seven-provisions EternalRedemption.note | Hebrews 9:12 | "Having obtained eternal redemption for us." | "…but by his own blood he entered in once into the holy place, **having obtained eternal redemption for us**." | **EXACT** (partial) |
| 11 | blood.ts blood-atonement-semantics (lexical claim) | Romans 5:11 | content claims KJV uses "atonement" in Romans 5:11 for reconciliation | "And not only so, but we also joy in God through our Lord Jesus Christ, by whom we have now received the **atonement**." | **LEXICAL CLAIM VERIFIED** — KJV Rom 5:11 does read "atonement"; the safeguard is accurate. |

**Counts:** direct quotations checked = **10** (rows 1-10; row 11 is a lexical claim, verified separately). **Mismatches = 0.** **Minor-variances = 1** (#5 Romans 5:9 drops "now").

## Contextual relevance

Load-bearing references read in fetched KJV context:
1. **Leviticus 17:11** (life in the blood). KJV: "the life of the flesh is in the blood: and I have given it to you upon the altar to make an atonement for your souls." Content links blood with life and the altar. **Contextually fair.**
2. **Hebrews 10:1-4** (could not take away sins). KJV: "it is **not possible** that the blood of bulls and of goats **should take away sins** … in those sacrifices there is a **remembrance again made of sins every year**." Content: "the inability of animal blood to take them away … annual remembrance of sins." **Fair and load-bearing.**
3. **Hebrews 9:13-14** (ceremonial purification vs conscience). KJV: "the blood of bulls and of goats … **sanctifieth to the purifying of the flesh**: How much more shall the blood of Christ … **purge your conscience** from dead works to serve the living God?" The comparison table maps row "Purification: Appointed ceremonial purification (Hebrews 9:13) | Cleanses the conscience from dead works (Hebrews 9:14)". **Fair and precise.**
4. **Leviticus 5:11-13** (flour exception). KJV: "if he be **not able to bring** two turtledoves … then he that sinned shall bring … the tenth part of an ephah of **fine flour for a sin offering** … And the priest shall make an atonement for him … and it shall be forgiven him." This is genuinely a bloodless (flour) sin-offering provision for the poor. Content: "Not every offering involved blood: Leviticus 5:11-13 provides a flour exception for the very poor." **Contextually fair and accurately qualified.**
5. **Genesis 22:13** (the ram). KJV: "behold behind him **a ram** caught in a thicket by his horns … offered him up for a burnt offering in the stead of his son." Content insists "a ram — not a lamb." **Fair**; boundary upheld.
6. **Hebrews 12:24** (blood speaks better things than Abel). KJV: "the blood of sprinkling, that **speaketh better things than that of Abel**." Content distinguishes Abel's *offering* (Heb 11:4 / Gen 4:4) from Abel's *blood* (Gen 4:10) and says Christ's blood speaks better things. **Fair**; the "two Abel references must not be conflated" safeguard is contextually sound.

No stretched or proof-texted uses. The central "covering vs taking away sins" distinction is presented as a *teaching* description with an explicit lexical safeguard (blood-atonement-semantics), not as an imposed redefinition — contextually careful.

## Classification audit

- **blood-eden-covering** — labelled `"classification": "theological-interpretation"`, `"origin": "newly-developed"`; body states plainly: "Scripture does **not** explicitly record an animal sacrifice at this point; reading the skins as the first sacrifice is an **illustrative interpretation**, widely held but not an explicit statement of the text." → **correctly labelled synthesis; not presented as explicit Scripture.** Boundary upheld.
- **blood-perfect-sacrifice** — labelled `"theological-interpretation"`. The four-way distinction (ceremonial purification / sacrificial covering as teaching description / cleansing of conscience / actual removal of sins) is synthesis, correctly labelled.
- **blood-atonement-semantics** — labelled `"theological-interpretation"`; a word-study safeguard (kaphar range; Rom 5:11 "atonement" = katallage/reconciliation). Correctly labelled.
- **blood-life-in-the-blood / blood-abel-offering-vs-blood / blood-abrahams-ram / blood-passover-and-covenant / blood-annual-covering** — labelled `"explicit-scripture"`, `"origin": "manuscript"`; each anchored to cited verses. Appropriate.
- **Comparison table "Shadow and substance"** — labelled `"explicit-scripture"`. Every cell cites a Hebrews reference **except one**: row "Redemption" former-column reads "Covering under the appointed administration" with **no citation** — this is interpretive language (the atlas's own teaching term "covering") sitting inside an "explicit-scripture"-labelled table. See PROPOSED #2. The `qualifications` block does elsewhere define "covering" as a teaching description, so the table cell is consistent with the atlas's stated usage, but the cell itself is uncited synthesis under an explicit-scripture label.
- **seven-provisions** — labelled `"explicit-scripture"`; every item carries a reference + a verbatim (or near-verbatim) note. Appropriate, subject to the Romans 5:9 minor-variance (#5).

No unlabelled synthesis presented as explicit Scripture, **except** the single uncited "Covering under the appointed administration" table cell noted above.

## Manuscript divergences

Comparing implemented content against `manuscript-excerpts.json` area TR-05 (keywords "blood", "sacrifice"). Divergences/limits WITHOUT resolution:

1. **Excerpt coverage gap.** The TR-05 manuscript excerpts contain the Master-Timeline / "seven threads" / "shadow and substance" framing ("Hebrews 10:1–18 distinguishes the repeated sacrifices of the Law from the effective offering of Christ"), but **not** the chapter-04 section prose (Life in the blood / Abel / Passover / annual covering / perfect sacrifice / seven provisions). A verbatim implemented-vs-manuscript diff of those sections is therefore **not possible from the fixture** — UNVERIFIABLE against manuscript, not a contradiction.
2. **Explorer entries claim manuscript origin.** Provenance strings say "Master manuscript chapter 04, section 'Life in the blood'" etc. The supplied excerpt does not include those section texts to confirm verbatim origin; recorded as an evidence limit.
3. **Alignment where comparable.** The excerpt's "shadow and substance / Hebrews 10:1–18" emphasis is faithfully expanded (not contradicted) by the implemented comparison table and blood-perfect-sacrifice entry. The excerpt's "blood reveals the price" is echoed by the explorer's `christFocus`. No theological divergence detected.
4. The manuscript excerpt's discussion prompt "Why must the cross and resurrection remain central?" is consistent with the implemented once-for-all emphasis.

## Objective editorial defects (file + exact strings)

1. **Romans 5:9 quotation drops "now"** (also Quotation #5). `content/biblical-atlas/explorers/blood.ts` seven-provisions Justification.note exact string: `note: "'Being justified by his blood, we shall be saved from wrath through him.'"` — KJV reads "being **now** justified". Presented in quotation marks as verbatim.
2. **Elided book-less reference.** `content/biblical-atlas/chapters/the-blood.ts:71` exact string `"reference": "10:1–18"` — no book name; elided continuation of the preceding `"Hebrews 9:11–15"`. (Same B6 family.) Also the pack "Foundational Scripture" list reproduces the bare "10:1–18 (KJV)".
3. **fulfillment spelling.** `content/biblical-atlas/chapters/the-blood.ts:60` exact string `"…but between an appointed shadow and its effective fulfillment."` uses American "fulfillment"; TR-04 explorer modules use British "fulfilment". Programme-wide inconsistency (see TR-04 defect D1).
4. **Dash-style inconsistency.** `the-blood.ts` uses en-dash ranges (`"Hebrews 9:11–15"`, `"10:1–18"`, `"John 10:17–18"`) while `blood.ts` uses hyphens (`"Hebrews 9:11-15"`, `"Romans 6:23"`, `"John 10:17-18"`). Same references, two styles across the chapter/explorer pair. B6 normalisation pending.

No spelling errors beyond the fulfilment/fulfillment variance; no "Judas/Judah" confusion; cross-references resolve to real books/chapters. Note: no ").;" artifacts in TR-05 (the pack does not serialise array fields for this area).

## PROPOSED refinements (pending review)

**PROPOSED — PENDING REVIEW** (rationale + Scripture basis; NOT applied):

1. **PROPOSED — PENDING REVIEW:** Restore "now" to the Romans 5:9 note ("Being **now** justified by his blood, we shall be saved from wrath through him.") or mark the omission, so the quoted note matches the KJV. *Rationale:* it is presented in quotation marks as verbatim within an "explicit-scripture" set. *Scripture basis:* Romans 5:9.
2. **PROPOSED — PENDING REVIEW:** In the "Shadow and substance" comparison table, either add a citation/qualifier to the uncited cell "Covering under the appointed administration" (row Redemption, former column), or move the table's classification to reflect that one cell is the atlas's teaching description rather than explicit Scripture. *Rationale:* keeps the "explicit-scripture" label honest; the atlas elsewhere (blood-atonement-semantics, qualifications) defines "covering" as a teaching term. *Scripture basis:* Hebrews 9-10 (the framework the table summarises).
3. **PROPOSED — PENDING REVIEW:** Resolve the B6 dash-normalisation and the book-less "10:1–18" elision across `the-blood.ts`/`blood.ts`, and align fulfilment/fulfillment spelling with whichever house style the reviewer adopts. *Rationale:* objective consistency; no doctrinal effect.
4. **PROPOSED — PENDING REVIEW (optional strengthening):** Consider adding an explicit note that former sacrifices DID effect ceremonial forgiveness/cleansing under the Law (e.g. Leviticus 4:20/26 "and it shall be forgiven him"; Leviticus 5:13 "it shall be forgiven him"; Hebrews 9:13 "purifying of the flesh"), to make unambiguous that the atlas does not deny the cleansing/forgiveness language Scripture uses of former sacrifices. The boundary is already respected in substance (the content affirms "appointed ceremonial purification"), so this is a reinforcement, not a correction. *Scripture basis:* Leviticus 4-5; Hebrews 9:13.

No boundary violations found: repeated former sacrifices vs Christ's once-for-all is explicit; former atonement/ceremonial purification contrasted with (not denied of) forgiveness; Abel's offering distinguished from Abel's blood; Abraham's substitute is a **ram** (Genesis 22:13), never a lamb — reinforced by `qualifications` and the open plate correction corr-ram-not-lamb.

## Artwork & resources

**Associated plate / correction ids (from pack "Related artwork"):**
- `image14.jpg` (**atlas-plate-04**) — "Atlas plate 04 — The Blood" — classification **illustrative-typology** — correction **corr-ram-not-lamb** (open): "Abraham's sacrificial substitute depicted or lettered as a lamb." (Must be a ram per Genesis 22:13.)
- Module illustration record (`the-blood.ts:78-85`): plate "Atlas plate 04", src `/api/biblical-atlas/artwork/image14.jpg`, `artworkState: "pending-review"`. Caption/alt: "Revised illustration of Abraham's ram (Genesis 22:13)."

**Downloadable resources (module `externalResources`):**
- "Scripture reading resource" → https://www.biblegateway.com/
- "Further teaching" → https://www.echoesandvisions.com/

## Evidence appendix (fetch URLs + retrieved dates)

KJV via `https://bible-api.com/<ref>?translation=kjv` (UA header sent; cached `/tmp/kjv-cache-a.json`). All retrieved **2026-12-17 (UTC) / 2026-12-18 (ACDT)**.

- leviticus 17:11 → https://bible-api.com/leviticus+17:11?translation=kjv
- genesis 22:13-18 → https://bible-api.com/genesis+22:13-18?translation=kjv
- 1 corinthians 5:7 → https://bible-api.com/1+corinthians+5:7?translation=kjv
- ephesians 1:7 → https://bible-api.com/ephesians+1:7?translation=kjv
- romans 5:9 → https://bible-api.com/romans+5:9?translation=kjv
- romans 5:11 → https://bible-api.com/romans+5:11?translation=kjv
- 1 john 1:7 → https://bible-api.com/1+john+1:7?translation=kjv
- colossians 1:20-22 → https://bible-api.com/colossians+1:20-22?translation=kjv
- hebrews 13:12 → https://bible-api.com/hebrews+13:12?translation=kjv
- hebrews 10:19-22 → https://bible-api.com/hebrews+10:19-22?translation=kjv
- hebrews 9:12 → https://bible-api.com/hebrews+9:12?translation=kjv
- hebrews 9:13-14 → https://bible-api.com/hebrews+9:13-14?translation=kjv
- hebrews 9:26 → https://bible-api.com/hebrews+9:26?translation=kjv
- hebrews 10:1-4 → https://bible-api.com/hebrews+10:1-4?translation=kjv
- hebrews 10:1-18 → https://bible-api.com/hebrews+10:1-18?translation=kjv
- hebrews 9:11-15 → https://bible-api.com/hebrews+9:11-15?translation=kjv
- leviticus 5:11-13 → https://bible-api.com/leviticus+5:11-13?translation=kjv
- leviticus 16:1-34 → https://bible-api.com/leviticus+16:1-34?translation=kjv
- genesis 3:15 / 3:21 / 4:4 / 4:10 / 8:20 → https://bible-api.com/<ref>?translation=kjv
- hebrews 11:4 / 12:24; exodus 12:1-14 / 24:3-8; john 10:17-18; romans 6:23; luke 22:20 — all fetched (see cache)

*End of TR-05 findings. No approval recorded; decision belongs to David George.*
