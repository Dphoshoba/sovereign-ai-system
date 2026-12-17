# TR-04 — The five principal covenants — ANALYSIS FINDINGS

**Prepared by:** agent (analysis only — no content edited; no approval recorded)
**Decision owner:** David George (human reviewer). All content remains draft/unverified; programme under production HOLD.
**Date of analysis:** 2026-12-17 (UTC) / 2026-12-18 (ACDT)
**Pack:** `docs/biblical-atlas/review-pack/TR-04-the-five-principal-covenants.md`
**Source modules opened:** `content/biblical-atlas/chapters/covenants-of-god.ts` · `content/biblical-atlas/explorers/covenants.ts` · `lib/biblical-atlas/explorer.ts`
**Integrity:** pack checksums recomputed — `covenants-of-god.ts` `1fae563eb68ed03f` = pack ✓; `lib/biblical-atlas/explorer.ts` `ac6675b58e129e48` = pack ✓. (`explorers/covenants.ts` is the covenant-data source named in the pack's "covenant data" units; its checksum is not separately listed in the pack header.)
**Pack↔module verbatim spot-checks (exact substring, 5/5 pass):**
1. "God covenanted with Noah, his descendants and living creatures, promising that a flood would not again destroy all flesh." — pack ✓ / ch3 ✓
2. "Abraham believed God and was counted righteous before circumcision and before the Mosaic Law" — pack ✓ / ch3 ✓ / covenants.ts ✓
3. "The rainbow, explicitly established by Scripture: 'I do set my bow in the cloud' (Genesis 9:12-13)." — pack ✓ / covenants.ts ✓
4. "Scripture does not formally designate an Edenic covenant" — pack ✓ / covenants.ts ✓
5. "Moses mediated the Mosaic Covenant (Exodus 20:19; Galatians 3:19)." — pack ✓ / covenants.ts ✓

## Quotation verification

Method: each quoted string normalised (case, punctuation, elision markers ignored) and tested for verbatim presence in the fetched KJV passage. Verdict key: EXACT / MINOR-VARIANCE (describe) / MISMATCH (describe) / UNVERIFIABLE (why).

| # | Location | Ref | Quoted text (as implemented) | Fetched KJV | Verdict |
|---|---|---|---|---|---|
| 1 | covenants.ts noahic.sign | Genesis 9:12-13 | "I do set my bow in the cloud" | "**I do set my bow in the cloud**, and it shall be for a token of a covenant between me and the earth." | **EXACT** (partial verse) |
| 2 | covenants.ts abrahamic.sign | Genesis 17:11-13 | "my covenant in your flesh" | Gen 17:13: "…and **my covenant shall be in your flesh** for an everlasting covenant." | **MINOR-VARIANCE** — KJV reads "my covenant **shall be** in your flesh"; the quote drops "shall be" with no ellipsis. |
| 3 | covenants.ts new.biblicalContext | Jeremiah 31:31 | "Behold, the days come, saith the LORD, that I will make a new covenant with the house of Israel, and with the house of Judah" | "**Behold, the days come, saith the LORD, that I will make a new covenant with the house of Israel, and with the house of Judah:**" | **EXACT** |
| 4 | covenants.ts new.parties / ctx.para2 | Romans 11:1-2 | "God hath not cast away his people" | Rom 11:2: "**God hath not cast away his people** which he foreknew." | **EXACT** (partial) |
| 5 | covenants.ts new.promises (Relationship) | Hebrews 8:10 | "I will be to them a God, and they shall be to me a people" | "**and I will be to them a God, and they shall be to me a people:**" | **EXACT** |
| 6 | covenants.ts new.promises (Revelation) | Hebrews 8:11 | "all shall know me" | "**for all shall know me**, from the least to the greatest." | **EXACT** (partial) |
| 7 | covenants.ts new.sacrificialProvision / ctx.para2 | Luke 22:20; 1 Cor 11:25 | "the new testament in my blood" | Luke 22:20: "This cup **is the new testament in my blood**, which is shed for you." / 1 Cor 11:25 same wording. | **EXACT** (partial; identical in both cited verses) |
| 8 | covenants.ts ctx.para1 | Jeremiah 31:13 | "I will turn their mourning into joy" | "…**for I will turn their mourning into joy**, and will comfort them…" | **EXACT** (partial) |
| 9 | covenants.ts ctx.para1 | Jeremiah 31:32 (cited via 31:31-34) | "not according to the covenant that I made with their fathers" | Jer 31:32: "**Not according to the covenant that I made with their fathers** in the day that I took them by the hand…" | **EXACT** (partial; case-insensitive) — but see defect D5: quote carries no explicit verse reference. |
| 10 | NEW_COVENANT_PROVISIONS Transformation.note | Jeremiah 31:33 | "I will put my law in their inward parts, and write it in their hearts." | "**I will put my law in their inward parts, and write it in their hearts**;" | **EXACT** |
| 11 | NEW_COVENANT_PROVISIONS Relationship.note | Jeremiah 31:33 | "I will be their God, and they shall be my people." | Fetched KJV (bible-api, getbible, KJBO, BibleStudyTools, BibleHub-KJV — all five): "…**and will be their God, and they shall be my people.**" (no "I") | **MINOR-VARIANCE** — the note supplies the pronoun "**I** will be their God"; every KJV witness fetched reads "and **will be** their God". Content inserts "I". (Note: the parallel Hebrews 8:10 form "I will be to them a God" is separately exact — see #5. Possible inter-edition variance flagged for reviewer; not guessed.) |
| 12 | NEW_COVENANT_PROVISIONS Revelation.note | Jeremiah 31:34 | "they shall all know me, from the least of them unto the greatest." | "**for they shall all know me, from the least of them unto the greatest of them, saith the LORD**;" | **EXACT** (partial; KJV continues "of them") |
| 13 | NEW_COVENANT_PROVISIONS Forgiveness.note | Jeremiah 31:34 | "I will forgive their iniquity, and I will remember their sin no more." | "**for I will forgive their iniquity, and I will remember their sin no more.**" | **EXACT** |
| 14 | covenants.ts new.sacrificialProvision | Hebrews 9:11-15, 26; 10:10-14 | (references only, no quoted string) | — | no quotation to verify |
| 15 | Manuscript excerpt (front matter, not implemented text) | Psalm 115:1 | "Not unto us, O LORD, not unto us, but unto thy name give glory." | (front-matter dedication in the manuscript excerpt) | **OUT OF SCOPE** — appears only in the manuscript excerpt, not in the implemented teaching text; noted, not verified as content. |

**Counts:** direct quotations checked = **13** (rows 1-13; rows 14-15 excluded). **Mismatches = 0.** **Minor-variances = 2** (#2 Genesis 17:13 "shall be" dropped; #11 Jeremiah 31:33 "I" inserted).

## Contextual relevance

Load-bearing references read in fetched KJV context:
1. **Jeremiah 31:31-34 + Hebrews 8:10-12** (the four New Covenant provisions). Hebrews 8:8-12 quotes Jeremiah 31:31-34 nearly verbatim as the charter of the better covenant. The content's four provisions (Transformation / Relationship / Revelation / Forgiveness) map exactly onto Hebrews 8:10a, 8:10b, 8:11, 8:12. **Contextually fair and precise.** The four-provision framing is a synthesis, but each provision is explicitly anchored to a cited verse.
2. **Galatians 3:17-19** — "the later Law does not annul the earlier promise." KJV: "the law, which was four hundred and thirty years after, **cannot disannul**, that it should make the promise of none effect … It was **added because of transgressions**." **Fair.** Supports both the Abrahamic-covenant durability claim and the Mosaic "added because of transgressions" claim.
3. **1 Peter 3:18-22** (Noahic typology). KJV: "eight souls were **saved by water**. The **like figure whereunto even baptism** doth also now save us … by the resurrection of Jesus Christ." Content: "First Peter 3:18-22 explicitly connects Noah's deliverance through water with baptism and Christ's resurrection — an explicit apostolic typological reference." **Fair**; the content correctly labels it "typological" and "explicit apostolic" (Peter himself calls it a "like figure"/antitype).
4. **Genesis 9:8-17** (bow sign). **Fair**; the rainbow is explicitly called "the token of the covenant" — supports the "signs only where Scripture explicitly establishes one" boundary.
5. **Genesis 22:16-18** (oath to Abraham). KJV: "**By myself have I sworn**, saith the LORD … in thy seed shall all the nations … be blessed." **Fair**; grounds the "explicit divine oath" claim (cross-referenced to Hebrews 6:13).

No stretched uses detected. Mosaic-supersession vs fulfilment boundary is carefully preserved: the content states three times that "Hebrews 8:13 concerns the former Mosaic covenant, not cancellation of every earlier divine promise" — consistent with Galatians 3:17 (Law does not disannul the promise).

## Classification audit

- **Eden** is presented via `EDEN_CONTEXT` labelled `"classification": "theological-interpretation"`, with body text "Scripture does not formally designate an Edenic covenant, and this registry imposes no disputed covenant classification upon it." → **correctly labelled synthesis; Eden is context-only, NOT counted as a sixth covenant.** Boundary upheld.
- **NEW_COVENANT_CONTEXT** (Jeremiah's context / NT application) is labelled `"theological-interpretation"`. → correctly labelled.
- **NEW_COVENANT_PROVISIONS** is labelled `"explicit-scripture"`, and every item carries a `reference` (Hebrews 8:10 / 8:11 / 8:12) plus a Jeremiah 31:33-34 note. The four-fold *grouping* is a synthesis structure, but it is fully scripture-anchored and the label refers to the per-item basis. **Acceptable; minor note:** the "explicit-scripture" label covers the item references, not the editorial decision to group them into exactly four.
- **Covenant registry records** (`ATLAS_COVENANTS`) self-label interpretive moves inline: Noahic relationToPreceding "(theological interpretation)"; Abrahamic relationToPreceding "(theological interpretation; the manuscript's progression treats it as the promise covenant)"; Davidic relationToPreceding "(Genesis 49:10 — theological interpretation)"; New Covenant obligations "(Hebrews 8:10; Ephesians 2:8-10 — theological interpretation)". Provenance string declares "not manuscript-verbatim where marked developed." → **synthesis/interpretation is labelled as such; not presented as explicit Scripture.**
- **Mosaic sign** — content refuses to invent a sign: "None identified in Scripture as a designated sign of the Sinai covenant. (The Sabbath is called a perpetual sign … Scripture does not formally label it the covenant sign — no sign is invented here.)" → boundary "no invented covenant signs" upheld.

No unlabelled synthesis presented as explicit Scripture found in TR-04.

## Manuscript divergences

Comparing implemented content against `manuscript-excerpts.json` area TR-04 (keyword "covenant"). The supplied TR-04 excerpts are the **manuscript front matter** (dedication, editorial note, Contents, Master-Timeline opening) — they do **not** contain the chapter-03 covenant teaching prose. Divergences/limits, listed WITHOUT resolution:

1. **Excerpt coverage gap.** The TR-04 manuscript excerpts contain no chapter-03 covenant-specific teaching text (the "covenant" keyword matched front matter and Master-Timeline). Therefore a verbatim implemented-vs-manuscript comparison of the covenant registry is **not possible from the supplied excerpt fixture** — recorded as UNVERIFIABLE against manuscript, not as a contradiction. The pack's own "Manuscript excerpt" section shows the same front-matter content.
2. **Registry provenance.** `COVENANT_PROVENANCE` states the five records were "Developed for EV-ATLAS-04 §5 from the cited Scriptures (KJV) and the master manifest chapter 03 … not manuscript-verbatim where marked developed." The implemented registry is thus **developed/expanded** relative to manuscript, self-declared. No manuscript text is available in the fixture to diff against.
3. **Elided reference in pack vs module.** The pack editorial flag notes "Elided continuation reference 'Hebrews 8:6–13; 9:15' preserved as written (B6 normalisation pending)." Module line `covenants-of-god.ts:79` = `"reference": "9:15"` (book-less). Consistent with the flag; recorded as a defect (D2 below), not a manuscript divergence.
4. No theological contradiction between the implemented covenants content and the manuscript front-matter excerpts (the dedication itself calls Christ "the Mediator of the New Covenant, our everlasting High Priest" — consistent with the registry).

## Objective editorial defects (file + exact strings)

1. **fulfilment/fulfillment spelling inconsistency within TR-04.** `content/biblical-atlas/chapters/covenants-of-god.ts:53` uses American **"fulfillment"** (exact: `"…and its ultimate Christian fulfillment in Jesus, whose reign has no end (Luke 1:32–33)."`), while `content/biblical-atlas/explorers/covenants.ts:114` and `:125` use British **"fulfilment"** (exact: `"An immediate historical setting in Solomon and, in Christian fulfilment, an everlasting reign in Jesus (Luke 1:32-33)."` and `"…Peter preaches the resurrection of Christ as the fulfilment of the Davidic promise (Acts 2:29-36)."`). Same area, same concept, two spellings. (Programme-wide: `the-blood.ts:60` also uses "fulfillment".)
2. **Elided book-less reference.** `content/biblical-atlas/chapters/covenants-of-god.ts:79` exact string `"reference": "9:15"` — "9:15" has no book name; it is an elided continuation of the preceding `"Hebrews 8:6–13"`. Already flagged B6-pending; recorded, not edited.
3. **Pack serialisation artifact ").;"** — the TR-04 pack renders covenant `promises[]`/`parties[]` arrays by joining period-terminated strings with ";", producing **10 occurrences** of the malformed sequence ").;" (e.g. pack line 147: "No further universal flood to destroy all flesh (Genesis 9:11).; Preservation of the created order (Genesis 8:22; 9:1-3)."; also lines 165, 201). This is a defect in the **generated pack**, not in the content module (the module stores each promise as a clean array element ending in "."). Recorded as a pack-generation editorial defect.
4. **Dash-style inconsistency for the same reference.** Pack TR-04 contains both "Hebrews 8:6-13" (hyphen, ×4) and "Hebrews 8:6–13" (en-dash, ×3) for the identical range; likewise module `covenants-of-god.ts` uses en-dashes in `furtherReading` while `covenants.ts` uses hyphens throughout. B6 normalisation pending.
5. **Quotation without an explicit verse reference.** `content/biblical-atlas/explorers/covenants.ts` `NEW_COVENANT_CONTEXT.paragraphs[0]` exact string: `"The covenant is made 'not according to the covenant that I made with their fathers' — a contrast with Sinai, not with the Abrahamic promise."` The quoted clause is Jeremiah 31:32 but carries **no inline citation** (the reference is implicit from the surrounding Jeremiah 31:31-34 citation). Verbatim text is EXACT (#9); the defect is the missing attribution.

No spelling errors beyond the fulfilment/fulfillment variance; no "Judas/Judah" confusion; cross-references resolve to real books/chapters.

## PROPOSED refinements (pending review)

**PROPOSED — PENDING REVIEW** (rationale + Scripture basis; NOT applied):

1. **PROPOSED — PENDING REVIEW:** Reconcile quotation #2 (Genesis 17:13). Either restore the full KJV clause ("my covenant **shall be** in your flesh") or add an ellipsis to signal compression. *Rationale:* it is presented as a verbatim quote (single quotation marks + citation), so it should match the KJV exactly or mark the elision. *Scripture basis:* Genesis 17:13.
2. **PROPOSED — PENDING REVIEW:** Reconcile quotation #11 (Jeremiah 31:33 note "I will be their God"). The five KJV witnesses fetched read "and **will be** their God" (no leading "I"). Options for the reviewer: (a) drop the inserted "I" to match the KJV witnesses, (b) retain "I" with an editorial note that the subject is carried from the preceding clause, or (c) prefer the Hebrews 8:10 wording ("I will be to them a God") which is exact. *Rationale:* the note is introduced as a direct quotation of Jeremiah 31:33. *Scripture basis:* Jeremiah 31:33; Hebrews 8:10. **Not resolved here** — inter-edition KJV variance possible; reviewer decides.
3. **PROPOSED — PENDING REVIEW:** Add the explicit citation "(Jeremiah 31:32)" to the currently unattributed quotation in `NEW_COVENANT_CONTEXT.paragraphs[0]` (defect D5). *Rationale:* every other quoted clause in the block is cited; this one is not. *Scripture basis:* Jeremiah 31:32.
4. **PROPOSED — PENDING REVIEW:** Normalise fulfilment→fulfilment (or the reverse) across TR-04 modules, and resolve the B6 dash-normalisation and the book-less "9:15" elision, so references render consistently. *Rationale:* objective consistency; no doctrinal effect. (Human B6 decision already pending per pack flag.)
5. **PROPOSED — PENDING REVIEW:** Fix the pack serialiser's ").;" join for multi-item `promises[]`/`parties[]` arrays so generated review packs do not present malformed punctuation to the reviewer. *Rationale:* pack-generation defect; does not alter content modules.

No boundary violations found. All five principal covenants present and distinct; Eden context-only; four provisions tied to Hebrews 8:10-12; no invented signs; Mosaic supersession distinguished from fulfilment of other covenant promises; Moses-mediator never merged with Aaron-priesthood (explicitly stated in `mosaic.mediator`).

## Artwork & resources

**Associated plate / correction ids (from pack "Related artwork"):**
- `image13.jpg` (**atlas-plate-03**) — "Atlas plate 03 — The Covenants of God" — classification **theological-interpretation** — correction **corr-moses-aaron-offices** (open): "Moses and Aaron offices must never be merged."
- Module illustration record (`covenants-of-god.ts:86-93`): plate "Atlas plate 03", src `/api/biblical-atlas/artwork/image13.jpg`, `artworkState: "pending-review"`. Caption affirms "Eden is an introductory theological framework; the five major covenants follow. Moses mediated Sinai; Aaron served as high priest." + Genesis 22:16–18 / Hebrews 7:22.

**Downloadable resources (module `externalResources`):**
- "Scripture reading resource" → https://www.biblegateway.com/
- "Further teaching" → https://www.echoesandvisions.com/

## Evidence appendix (fetch URLs + retrieved dates)

KJV via `https://bible-api.com/<ref>?translation=kjv` (UA header sent; cached `/tmp/kjv-cache-a.json`). Jeremiah 31:33 cross-checked against 4 further witnesses. All retrieved **2026-12-17 (UTC) / 2026-12-18 (ACDT)**.

- genesis 9:8-17 → https://bible-api.com/genesis+9:8-17?translation=kjv
- genesis 17:9-14 → https://bible-api.com/genesis+17:9-14?translation=kjv
- jeremiah 31:31-34 → https://bible-api.com/jeremiah+31:31-34?translation=kjv
- jeremiah 31:13 → https://bible-api.com/jeremiah+31:13?translation=kjv
- romans 11:1-2 → https://bible-api.com/romans+11:1-2?translation=kjv
- romans 11:17-29 → https://bible-api.com/romans+11:17-29?translation=kjv
- hebrews 8:6-13 → https://bible-api.com/hebrews+8:6-13?translation=kjv
- hebrews 9:15 → https://bible-api.com/hebrews+9:15?translation=kjv
- luke 22:20 → https://bible-api.com/luke+22:20?translation=kjv
- 1 corinthians 11:23-26 → https://bible-api.com/1+corinthians+11:23-26?translation=kjv
- galatians 3:17-19 → https://bible-api.com/galatians+3:17-19?translation=kjv
- genesis 22:16-18 → https://bible-api.com/genesis+22:16-18?translation=kjv
- 1 peter 3:18-22 → https://bible-api.com/1+peter+3:18-22?translation=kjv
- genesis 12:1-3 / 15:1-18 / 8:20-22 / 49:10; isaiah 54:9; exodus 19:3-8 / 24:1-8 / 31:16-17; leviticus 16:1-34; deuteronomy 28:1-2; hebrews 10:1-4 / 9:11-15 / 10:10-18; 2 samuel 7:4-17; psalm 89:3-4 / 89:35-37; luke 1:32-33; acts 2:29-36; revelation 22:16; ephesians 2:11-22 / 3:6 — all fetched from `https://bible-api.com/<ref>?translation=kjv` (see cache).

**Jeremiah 31:33 cross-check witnesses (retrieved 2026-12-17/18):**
- getbible KJV → https://api.getbible.net/v2/kjv/24.json (Jer 31:33: "…and will be their God, and they shall be my people.")
- KingJamesBibleOnline → https://www.kingjamesbibleonline.org/Jeremiah-31-33/ ("…and will be their God…")
- BibleStudyTools KJV → https://www.biblestudytools.com/kjv/jeremiah/31-33.html ("…and will be their God…")
- BibleHub → https://biblehub.com/jeremiah/31-33.htm (KJV panel: "…and will be their God…"; the "and I will be their God" string on that page belongs to a non-KJV modern translation panel)

All five KJV renderings agree: Jeremiah 31:33 reads "and **will be** their God" (no leading "I"). Verdict for quotation #11 recorded as MINOR-VARIANCE on this evidence; not guessed.

*End of TR-04 findings. No approval recorded; decision belongs to David George.*
