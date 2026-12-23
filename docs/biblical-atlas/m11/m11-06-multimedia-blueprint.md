# M11-06 — Multimedia Teaching Ministry Production Blueprint

**Programme:** Echoes & Visions Interactive Biblical Atlas (`ATLAS_PROGRAMME`, lib/biblical-atlas/registry.ts)
**Collection:** *From Creation to Eternity* (`ATLAS_COLLECTION`)
**Documentary title:** *From Creation to Eternity — The Unfolding of God's Redemptive Purpose*
**Deliverable:** docs/biblical-atlas/m11/m11-06-multimedia-blueprint.md (M11-06, docs/biblical-atlas/EV-ATLAS-M11.md §M11-06)
**Date:** 2026-12-22 · **Status:** DRAFT blueprint — for authorial review by David George
**Default Scripture translation:** KJV (`ATLAS_DEFAULT_TRANSLATION = "KJV"`, lib/biblical-atlas/registry.ts). All Scripture quotations in this blueprint are KJV, with KJV spelling preserved verbatim (e.g. 'stedfast', 'Melchisedec', 'Beth-lehem', 'fulfilment').
**Language standard:** Australian/British English throughout (per EV-ATLAS-FINAL-002 §2 editorial standardisation recorded in content/biblical-atlas/chapters/master-timeline.ts header).

> **Governance notice.** Authorial approval of the atlas content (C.1–C.12, FINAL-005 §1) is distinct from publication authorisation, which is **withheld (production HOLD)** (lib/biblical-atlas/registry.ts review note). Nothing in this blueprint publishes, distributes or licenses any content; every narration line, scene and asset below remains subject to that HOLD and to the decisions listed in the closing section. Timeline and explorer content modules carry `editorialStatus: "draft"` / `scriptureVerification` states as recorded in their own files; where this blueprint quotes them, their status travels with the quotation.

---

## 0. Source modules and citation key

Every substantive teaching sentence in this blueprint is derived from, or quoted from, the approved teaching content in this repository. Citations use the following key (all paths repo-relative):

| Module | Cited as | Contents used |
|---|---|---|
| lib/biblical-atlas/registry.ts | `registry.ts` | `ATLAS_CHAPTERS` — canonical ten-chapter registry (ids, sequence, titles) |
| content/biblical-atlas/chapters/*.ts (10 files) | `chapters/<slug>.ts § '<heading>'` | Manuscript-imported teaching sections (master manuscript chapters 01–10) |
| content/biblical-atlas/timeline.ts | `timeline.ts <tl-id>` | 19 major movements `tl-01-eternal-purpose` … `tl-19-new-creation` (incl. `tl-17-rapture`) |
| content/biblical-atlas/explorers/*.ts (8 files) | `explorers/<file> <entry-id>` | Thematic explorers incl. `rod-of-his-strength` (13 entries) and `salvation` |
| content/biblical-atlas/genealogies/*.ts | `genealogies/milestones.ts <id>`, `genealogies/teaching.ts <id>` | 11 redemptive-lineage milestones; two-genealogy teaching |
| content/biblical-atlas/gallery.ts | `gallery.ts <plate-id/file>` | 12 gallery plates (`ATLAS_GALLERY_PLATES`) |
| content/biblical-atlas/sources.ts | `sources.ts artwork[]` | Artwork inventory (20 files, checksums); primary manuscript source (sha256 aa2a5eda30489a46…) |
| content/biblical-atlas/front-matter.ts | `front-matter.ts` | Front-matter artwork (image1.png, image1_v2.png — both `artworkState: "approved"`) |
| content/biblical-atlas/corrections.ts | `corrections.ts <corr-id>` | 10 correction-register entries (`corr-ram-not-lamb`, `corr-anchor-within-veil`, …) |
| docs/biblical-atlas/regenerated-collection/v1/MANIFEST.json | `MANIFEST.json` | 33-file regenerated collection v1: master-manuscript-revised-v1.docx/.pdf, scripture-index-v1 (225 distinct references), 10 posters, 10 presentations, epilogue artefacts |
| tests/biblical-atlas/*.test.ts | `tests/… <file>:<line>` | Pinned safeguard assertions (the binding wording register, §10) |

**Master manuscript grounding.** The chapter teaching sections were imported from *From_Creation_to_Eternity_Revised_Master.docx* (sha256 aa2a5eda30489a463d8803bdd743443cc57da75d1b2086f672de0d81ae12c6b2, `sources.ts primary`); the regenerated edition ships as master-manuscript-revised-v1.docx/.pdf in `MANIFEST.json` (stamp: regenerated edition v1, EV-ATLAS-FINAL-002 §4 coordinated pass, 2026-12-20). Manuscript-derived explorer entries carry `origin: "manuscript"` and provenance 'Master manuscript chapter NN, section …'.

**Narration tagging convention (used in §2 and §9):**

- `[APPROVED — quoted verbatim]` — the sentence(s) appear word-for-word in the cited module.
- `[APPROVED — quoted/condensed]` — verbatim quotation with elision marked '…'; no wording altered.
- `[DRAFT CONNECTIVE — requires authorial approval]` — new connective narration written for this blueprint. Carries no doctrine; must be approved, amended or struck before recording.

**Binding rule for all stages of production:** no narration, on-screen text, visual or marketing copy may contradict, dilute or paraphrase away any safeguard in the §10 register. Where a safeguard is quoted below, it is quoted exactly and must survive editing verbatim.

---

## 1. Ten-chapter documentary structure (1:1 with the atlas teaching chapters)

The documentary maps **1:1** to the canonical ten chapters of `ATLAS_CHAPTERS` (registry.ts, EV-ATLAS-01 §4), in registry order. A short prologue and the culminating epilogue sequence (§9) frame the ten chapters without adding an eleventh teaching unit — the epilogue is the separately registered `rod-of-his-strength` explorer (EV-ATLAS-04A), which the registry notes is "registered SEPARATELY from … the canonical ten-chapter registry (which is preserved unchanged)".

**Proposed total runtime: c. 110–125 minutes** (prologue c. 4′; ten chapters c. 8–10′ each; epilogue c. 10′; credits c. 3′). Runtime is a proposal requiring authorisation (§11, D1).

| Doc. ch. | Atlas chapter id | Atlas title (registry.ts) | Atlas subtitle | Era band (timeline.ts eras) | Principal timeline movements | Plate (gallery.ts) |
|---|---|---|---|---|---|---|
| Prologue | — | Title sequence: 'The eternal purpose' | — | Eternal purpose | tl-01-eternal-purpose | image1_v2.png (front-matter, Rapture edition v2) |
| 1 | ev-atlas-01-master-timeline | The Master Timeline | The eternal purpose of God | All eras (overview) | tl-01, tl-02, tl-03 (+ full 19-movement chain) | atlas-plate-01 (image2.png) |
| 2 | ev-atlas-02-promised-seed | The Promised Seed | The prepared body and the fulfilled promise | Creation and fall → Patriarchs → Christ | tl-04, tl-07, tl-12 | atlas-plate-02 (image12_v2.png) |
| 3 | ev-atlas-03-covenants-of-god | The Covenants of God | From promise to eternal inheritance | Patriarchs → Exodus and Law → Kingdom and prophets | tl-05, tl-06, tl-09, tl-10, tl-11 | atlas-plate-03 (image13_v2.png) |
| 4 | ev-atlas-04-the-blood | The Blood | From sacrificial covering to eternal redemption | Patriarchs → Exodus and Law → Christ | tl-06, tl-08, tl-09, tl-14 | atlas-plate-04 (image14.jpg) |
| 5 | ev-atlas-05-priesthood | The Priesthood | Aaron and the Law versus Christ after the order of Melchizedek | Exodus and Law → Christ | tl-09, tl-15 | atlas-plate-05 (image15_v2.png) |
| 6 | ev-atlas-06-dwelling-of-god | The Dwelling of God | From Eden to everlasting fellowship | Creation → Church → Consummation | tl-02, tl-16, tl-19 | atlas-plate-06 (image16_v3.png) |
| 7 | ev-atlas-07-salvation | Salvation | From the Ark of Noah to the Ark of Salvation | Patriarchs → Christ | tl-05, tl-14, tl-15 | atlas-plate-07 (image17_v2.png) |
| 8 | ev-atlas-08-kingdom-of-god | The Kingdom of God | From entrusted dominion to everlasting reign | Creation → Church → Consummation | tl-10, tl-13, tl-17, tl-18 | atlas-plate-08 (image18_v2.png) |
| 9 | ev-atlas-09-paradise-restored | Paradise Lost to Paradise Restored | The beginning and the glorious consummation | Creation and fall → Consummation | tl-02, tl-03, tl-19 | atlas-plate-09 (image19.jpg) |
| 10 | ev-atlas-10-jesus-christ-the-centre | Jesus Christ — The Centre | The Alpha and the Omega | All eras (convergence) | All 19 movements converge | atlas-plate-10 (image20.jpg) |
| Epilogue | — (explorer, separately registered) | The Rod of His Strength and the Ark of Salvation | From heavenly Zion to the nations of the earth — the grand concluding theological synthesis | Church → Consummation | tl-15, tl-16, tl-17, tl-18, tl-19 | atlas-plate-11 (epilogue-panorama-rod-dove_v1.png) |

Structural invariants:

- **Chapter order is the registry order.** The seven threads (chapters 02–08) sit between the Master Timeline (01) and Jesus Christ — The Centre (10), exactly as the manuscript's explicit cross-references require (`SEVEN_THREAD_IDS`, registry.ts — "Explicit manuscript cross-references only").
- **The Rapture movement (`tl-17-rapture`, sequence 17) is always placed before the return of Christ (`tl-18-return-of-christ`, sequence 18)** — "the catching away before the return in glory" (timeline.ts header, FINAL-012; author's prophetic framework: front-matter master timeline v2, stage 15). Any edit, trailer or short-form cut that reorders these movements breaches a pinned safeguard (§10, G5).
- **No dated chronology is asserted anywhere.** Timeline movements are `chronologicalCertainty: "sequential-undated"` (except tl-02/tl-03 `explicit-sequence`); the master timeline is "selected theological milestones rather than a complete dated chronology" (chapters/master-timeline.ts § 'The unfolding history'). On-screen dates are prohibited unless a future authorial decision supplies them (§11, D4).

---

## 2. Narration script drafts (per chapter)

Each block below carries its source citation. `[DRAFT CONNECTIVE — requires authorial approval]` blocks are the only new prose; everything substantive is quoted from the approved modules. Quotations reproduce the module wording exactly, including its KJV quotations and its safeguard clauses — **safeguard clauses may not be trimmed for time** (§10).

### Chapter 1 — The Master Timeline (ev-atlas-01-master-timeline)

**C1-N1** `[APPROVED — quoted verbatim]`
"Redemption is not an improvised response to the fall. Ephesians 1:4–10 locates God's purpose in Christ before the foundation of the world. The unfolding of history reveals that purpose progressively. The eternal Word precedes the created order (John 1:1–3)."
— chapters/master-timeline.ts § 'Before creation' (master manuscript ch. 01; cf. timeline.ts tl-01-eternal-purpose). Scriptures: Ephesians 1:4–10; 2 Timothy 1:9; John 1:1–3 (KJV).

**C1-N2** `[DRAFT CONNECTIVE — requires authorial approval]`
"Before the first day of creation, there was a purpose. And that purpose has a name."

**C1-N3** `[APPROVED — quoted verbatim]`
"Humanity was created in God's image for fellowship and stewardship (Genesis 1:26–28). Disobedience brought alienation and death (Romans 5:12). Genesis 3:15 is traditionally understood by Christians as the first announcement of the coming victory over the serpent."
— chapters/master-timeline.ts § 'Creation, fall and promise'; cf. timeline.ts tl-02-creation, tl-03-the-fall, tl-04-promised-seed. Scriptures: Genesis 1:26–28; Romans 5:12; Genesis 3:15; Galatians 3:16 (KJV).

**C1-N4** `[APPROVED — quoted verbatim]`
"Creation → Fall → Promise → Noah → Abraham → Israel → Exodus → Law → David → Prophets → Incarnation → Cross and resurrection → Ascension → Pentecost and Church → Rapture (the catching away of the Church, 1 Thessalonians 4:16–17; 1 Corinthians 15:51–52) → Return of Christ → New creation. These are selected theological milestones rather than a complete dated chronology."
— chapters/master-timeline.ts § 'The unfolding history' (progression 'The unfolding history'). The Rapture milestone precedes the Return of Christ milestone; this order is fixed (§10, G5).

**C1-N5** `[APPROVED — quoted/condensed]`
"The dead in Christ rise first; then living believers are caught up together with them in the clouds to meet the Lord in the air — the blessed hope of the Church, placed before the revelation of Christ in glory to reign (author's prophetic framework: front-matter master timeline v2, stage 15)."
— timeline.ts tl-17-rapture (description, verbatim). Scriptures: 1 Thessalonians 4:16–17; 1 Corinthians 15:51–52 (KJV).

**C1-N6** `[APPROVED — quoted verbatim]`
"The promised Seed identifies the Redeemer; the covenants reveal the promises; the blood reveals the price; the priesthood reveals the Mediator; the dwelling reveals fellowship; salvation reveals deliverance; the kingdom reveals the reign. Each finds its centre in Jesus Christ."
— chapters/master-timeline.ts § 'The seven threads'.

**C1-N7** `[DRAFT CONNECTIVE — requires authorial approval]`
"Seven threads, woven through one history. This film follows each of them — from the first promise in Eden to the last enemy destroyed."

**C1-N8** `[APPROVED — quoted verbatim]`
"Hebrews 10:1–18 distinguishes the repeated sacrifices of the Law from the effective offering of Christ. The cross and resurrection are the decisive redemptive events; the return of Christ brings the promised consummation."
— chapters/master-timeline.ts § 'Shadow and substance'. Scripture: Hebrews 10:1–18 (KJV).

**C1-N9** `[APPROVED — quoted/condensed]`
"The fullness of time is not merely a date on a chart: it is the appointed arrival of the Redeemer. The patriarchs received promises; the prophets anticipated their fulfilment; the apostles proclaimed the crucified and risen Christ. The Church now witnesses to Him while awaiting His appearing."
— chapters/master-timeline.ts § 'The eternal purpose and the fullness of time'. Scriptures: Ephesians 3:11; 2 Timothy 1:9; Galatians 4:4–5 (KJV).

### Chapter 2 — The Promised Seed (ev-atlas-02-promised-seed)

**C2-N1** `[APPROVED — quoted verbatim]`
"The first Adam stands at the beginning of fallen humanity; Christ, the last Adam, is the life-giving head of redeemed humanity. Romans 5:12–21 contrasts disobedience and obedience, condemnation and justification. First Corinthians 15:45–49 points to resurrection life."
— chapters/promised-seed.ts § 'The first and last Adam'; cf. genealogies/teaching.ts genealogy-first-last-adam.

**C2-N2** `[APPROVED — quoted/condensed]`
"Selected milestones: Eve → Seth → Noah → Shem → Abraham → Isaac → Jacob → Judah → David → Mary → Jesus Christ. These are not consecutive generations. … The promise to Abraham embraces blessing for the nations; Paul identifies the Seed with Christ (Galatians 3:16)."
— chapters/promised-seed.ts § 'The narrowing promise' (Mary included by authorial-review decision, EV-ATLAS-06R TR01-C01; the manuscript progression lists ten). On-screen lineage: genealogies/milestones.ts milestone-01-eve … milestone-11-jesus-christ (id: redemptive-milestones, 'Selected redemptive lineage milestones').

**C2-N3** `[APPROVED — quoted verbatim]`
"Matthew 1 traces the line through David and Solomon to Joseph, the husband of Mary. Luke 3 traces through David and Nathan and names Heli in connection with Joseph. The interpretation that Luke records Mary's ancestry through Joseph as son-in-law is traditional, not explicitly stated by Luke. The two accounts should not be forced into an unsupported genetic reconstruction."
— chapters/promised-seed.ts § 'Two genealogies'; cf. genealogies/matthew-1.ts, genealogies/luke-3.ts, genealogies/teaching.ts genealogy-distinct-emphases. Safeguard §10, G13.

**C2-N4** `[APPROVED — quoted/condensed]`
"Seth after Abel's death, Noah through the flood, Isaac through Sarah's barrenness, Judah through the royal line and his willingness to stand in Benjamin's place (Genesis 44:18–34), Joseph through the family's preservation in Egypt (Genesis 45:4–8), and Joash through the danger to David's house illustrate providential preservation."
— chapters/promised-seed.ts § 'Providence through generations'; cf. timeline.ts tl-07-israel-patriarchs: "Divine providence worked through real human circumstances — Judah through the family's preservation in Egypt, as Joseph confessed: 'ye thought evil against me; but God meant it unto good'." Scripture: Genesis 50:20 (KJV).

**C2-N5** `[DRAFT CONNECTIVE — requires authorial approval]`
"Generation after generation, the line is preserved — not because the people are flawless, but because the promise is."

**C2-N6** `[APPROVED — quoted verbatim]`
"The genealogy is not a catalogue of flawed people. Judah's family history, Ruth's loyalty and the preservation of Joash show that divine providence works through real human circumstances. The women named by Matthew remind us that grace is not restricted to human prestige. The promise narrows through Abraham, Isaac, Jacob, Judah and David, yet its blessing extends to the nations."
— chapters/promised-seed.ts § 'The preservation of the royal line'.

**C2-N7** `[APPROVED — quoted/condensed]`
"The eternal Son, who was with God and was God before creation, came into the world in fulfilment of God's eternal redemptive purpose. The unfolding preparation for His incarnation may be celebrated through eight devotional expressions: Planned, Prepared, Preserved, Promised, Protected, Projected, Propelled and Procured."
— chapters/promised-seed.ts § 'The promised and prepared body' (eight dimensions of divine preparation — the author's devotional framework; on-screen the eight words must be captioned as a devotional framework, not a biblical list).

**C2-N8** `[APPROVED — quoted verbatim]`
"In the fullness of time the eternal Word became flesh: Christ was conceived by the Holy Ghost and born of the virgin Mary. Hebrews presents the body prepared for His obedient offering. Scripture supplies no chromosome count or genetic mechanism."
— timeline.ts tl-12-incarnation (description). Scriptures: Luke 1:34–35; John 1:14; Hebrews 10:5–10; Galatians 4:4–5 (KJV). Safeguard §10, G12 — the final sentence may not be cut.

**C2-N9** `[APPROVED — quoted/condensed]`
"The incarnation serves the offering: the body was prepared so that by death the Son might destroy him that had the power of death, and deliver those who through fear of death were all their lifetime subject to bondage (Hebrews 2:14–15). Having taken a body, He said, 'Lo, I come to do thy will, O God'."
— chapters/promised-seed.ts § 'The purpose of the prepared body'. Scriptures: Hebrews 2:14–15; Hebrews 10:5–10 (KJV).

### Chapter 3 — The Covenants of God (ev-atlas-03-covenants-of-god)

**C3-N1** `[APPROVED — quoted verbatim]`
"God covenanted with Noah, his descendants and living creatures, promising that a flood would not again destroy all flesh. The rainbow is the sign (Genesis 9:8–17). Preservation of earthly life is not itself the removal of sin."
— chapters/covenants-of-god.ts § 'Noah and preservation'; cf. timeline.ts tl-05-noah-preservation; explorers/covenants.ts noahic (sign: "The rainbow, explicitly established by Scripture: 'I do set my bow in the cloud' (Genesis 9:12-13)"). Safeguard §10, G9.

**C3-N2** `[APPROVED — quoted verbatim]`
"God promised a people, land and blessing for all nations. Abraham believed God and was counted righteous before circumcision and before the Mosaic Law (Genesis 15:6; Romans 4). Galatians 3:17 explains that the later Law does not annul the earlier promise."
— chapters/covenants-of-god.ts § 'Abraham and promise'; cf. timeline.ts tl-06-abraham-promise; explorers/covenants.ts abrahamic (sign: "Circumcision, explicitly established: 'my covenant shall be in your flesh' (Genesis 17:11-13)").

**C3-N3** `[DRAFT CONNECTIVE — requires authorial approval]`
"Promise upon promise, oath upon oath — and each covenant marked exactly as Scripture marks it: no more, no less."

**C3-N4** `[APPROVED — quoted verbatim]` (on-screen text; narration may read the same lines)
Covenant signs, exactly as registered: Noahic — the rainbow ('I do set my bow in the cloud', Genesis 9:12–13); Abrahamic — circumcision ('my covenant shall be in your flesh', Genesis 17:11–13); Mosaic — "None identified in Scripture as a designated sign of the Sinai covenant. (The Sabbath is called a perpetual sign between God and Israel in Exodus 31:16-17; Scripture does not formally label it the covenant sign — no sign is invented here.)"; Davidic — "None identified in Scripture for the Davidic covenant."; New — "None formally designated in Scripture. The Lord's Supper remembers Christ's death rather than repeating His sacrifice (Luke 22:19; 1 Corinthians 11:23-26); Scripture does not label it a covenant sign, so none is invented here."
— explorers/covenants.ts noahic/abrahamic/mosaic/davidic/new (sign fields, verbatim). Eden context: "does not formally designate an Edenic covenant", "no disputed covenant classification" (tests/biblical-atlas/atlas-theology.test.ts:115–116). Safeguard §10, G4 — **no invented covenant signs** in narration, graphics or design.

**C3-N5** `[APPROVED — quoted verbatim]`
"Moses mediated the Sinai covenant; Aaron and his descendants served as priests. The Law reveals sin and establishes a holy order of worship. Its repeated sacrifices could not perfect the conscience or take away sins (Hebrews 10:1–4)."
— chapters/covenants-of-god.ts § 'Moses and preparation'; cf. explorers/covenants.ts mosaic mediator ("Moses mediated the Mosaic Covenant (Exodus 20:19; Galatians 3:19). Aaron served as high priest — distinct offices that are never merged (Exodus 28:1; Leviticus 8)" — correction corr-moses-aaron-offices); timeline.ts tl-09-moses-law.

**C3-N6** `[APPROVED — quoted verbatim]`
"The promise of a house, throne and kingdom in 2 Samuel 7 has an immediate historical setting in Solomon and its ultimate Christian fulfilment in Jesus, whose reign has no end (Luke 1:32–33)."
— chapters/covenants-of-god.ts § 'David and kingship'; cf. timeline.ts tl-10-david-kingdom; explorers/covenants.ts davidic mediator ("None recorded — the promise was delivered through Nathan the prophet (2 Samuel 7:4), a messenger, not a covenant mediator").

**C3-N7** `[APPROVED — quoted/condensed]`
"Jeremiah 31:31–34 and Hebrews 8:10–12 reveal four provisions: inward transformation, relationship with God, knowledge of God and forgiveness. Christ is the Surety of the better covenant (Hebrews 7:22) and its Mediator (Hebrews 8:6). Hebrews 8:13 concerns the former Mosaic covenant, not cancellation of every earlier divine promise."
— chapters/covenants-of-god.ts § 'The New Covenant'; cf. explorers/covenants.ts new-covenant-four-provisions ('I will put my law in their inward parts, and write it in their hearts', Jeremiah 31:33); timeline.ts tl-11-prophetic-revelation. Safeguard: the New Covenant is read "without erasing Israel" — "God hath not cast away his people", the Gentile believer is "grafted" (tests/biblical-atlas/atlas-theology.test.ts:133–136). §10, G10.

**C3-N8** `[APPROVED — quoted verbatim]`
"First, God writes His laws upon the heart: obedience is not merely external conformity. Second, He establishes relationship: He is their God and they are His people. Third, knowledge of God becomes a defining covenant privilege. Fourth, He promises mercy and no further remembrance of sins. These provisions are secured by Christ, not by the merit of the worshipper."
— chapters/covenants-of-god.ts § 'The four provisions of the New Covenant'.

**C3-N9** `[APPROVED — quoted verbatim]`
"God's promise and oath provide strong consolation to those who flee for refuge (Hebrews 6:13–20). The anchor of hope enters within the veil, where Jesus has entered as Forerunner. The Lord's Supper remembers Christ's death, rather than repeating His sacrifice (1 Corinthians 11:23–26)."
— chapters/covenants-of-god.ts § 'Two immutable things'. Anchor placement safeguard: §10, G2.

### Chapter 4 — The Blood (ev-atlas-04-the-blood)

**C4-N1** `[APPROVED — quoted verbatim]`
"Leviticus 17:11 connects blood with life and the altar: 'the life of the flesh is in the blood… it is the blood that maketh an atonement for the soul.' The wages of sin is death (Romans 6:23); Christ voluntarily gave His life (John 10:17-18). The significance of His blood is inseparable from His person and sacrificial death."
— explorers/blood.ts blood-life-in-the-blood; cf. chapters/the-blood.ts § 'Life in the blood'. Scripture: Leviticus 17:11 (KJV).

**C4-N2** `[APPROVED — quoted verbatim]`
"Genesis 3:21 records that the LORD God made coats of skins for Adam and his wife. Scripture does not explicitly record an animal sacrifice at this point; reading the skins as the first sacrifice is an illustrative interpretation, widely held but not an explicit statement of the text. What Genesis 3 does explicitly record is God's gracious provision of covering after the announcement of the promised Seed (Genesis 3:15)."
— explorers/blood.ts blood-eden-covering. Safeguard §10, G11 — visuals must caption the coats-of-skins scene as illustrative interpretation.

**C4-N3** `[APPROVED — quoted/condensed]`
"Abel's offering by faith (Hebrews 11:4) is distinct from his own blood crying from the ground (Genesis 4:10). … Christ's blood speaks better things than that of Abel (Hebrews 12:24) — the two Abel references must not be conflated."
— explorers/blood.ts blood-abel-offering-vs-blood.

**C4-N4** `[APPROVED — quoted verbatim]` **(pinned safeguard — never reword)**
"On Moriah, 'Abraham lifted up his eyes, and looked, and behold behind him a ram caught in a thicket by his horns' (Genesis 22:13). The substitute God provided for Isaac was a ram — not a lamb. Noah also sacrificed after deliverance (Genesis 8:20). Illustrations and teaching text must not substitute a lamb for the ram of Genesis 22:13."
— explorers/blood.ts blood-abrahams-ram; cf. chapters/the-blood.ts § 'From Abel to Abraham' ("Abraham offered the ram provided in place of Isaac (Genesis 22:13), not a lamb"); timeline.ts tl-06-abraham-promise ("on Moriah God provided the ram as the substitute"); corrections.ts corr-ram-not-lamb; tests/biblical-atlas/atlas-theology.test.ts:198–200; gallery.ts atlas-plate-04 ("including Abraham's substitute — a ram, not a lamb"). §10, G1. **Storyboard, design and stock-footage briefs must specify a RAM.**

**C4-N5** `[APPROVED — quoted verbatim]`
"The blood of the Passover lamb marked the houses of Israel (Exodus 12:7, 13). Paul identifies Christ as our Passover: 'Christ our passover is sacrificed for us' (1 Corinthians 5:7). Moses sprinkled covenant blood at Sinai (Exodus 24:8); Christ identified the cup with the New Covenant in His blood (Luke 22:20)."
— explorers/blood.ts blood-passover-and-covenant; cf. timeline.ts tl-08-exodus ("The blood of the Passover lamb marked the houses of Israel; God delivered Israel to bring them to Himself. Paul identifies Christ as our Passover").

**C4-N6** `[APPROVED — quoted/condensed]`
"Leviticus 16 describes the Day of Atonement, including the slain goat and the goat sent away. Hebrews 10:3-4 explains the annual remembrance of sins and the inability of animal blood to take them away. The former administration provided appointed ceremonial purification, not the final removal of sin. Not every offering involved blood; Leviticus 5:11-13 provides a flour exception."
— chapters/the-blood.ts § 'The annual covering'; cf. explorers/blood.ts blood-annual-covering.

**C4-N7** `[APPROVED — quoted verbatim]`
"Christ appeared to put away sin by the sacrifice of Himself (Hebrews 9:26). His offering is once for all, cleansing the conscience and obtaining eternal redemption. The teaching distinction between covering and taking away sins is central; the Hebrew term kaphar has a wider semantic range, and Romans 5:11 uses 'atonement' in the KJV for reconciliation."
— chapters/the-blood.ts § 'The perfect sacrifice'; cf. explorers/blood.ts blood-perfect-sacrifice, blood-atonement-semantics ('wider semantic range'; the atlas "does not claim that every biblical use of the word atonement means merely covering"). Scripture: Hebrews 9:26; Romans 5:11 (KJV).

**C4-N8** `[DRAFT CONNECTIVE — requires authorial approval]`
"From Abel's altar to Golgotha, one question runs through the whole Old Testament: what can take away sin? The New Testament answers with a Person."

**C4-N9** `[APPROVED — quoted verbatim]` (on-screen list, narrated)
"Seven provisions: Forgiveness (Ephesians 1:7); justification (Romans 5:9); cleansing (1 John 1:7); reconciliation (Colossians 1:20–22); sanctification (Hebrews 13:12); access (Hebrews 10:19–22); eternal redemption (Hebrews 9:12). Hebrews 9:15 also connects Christ's death with redemption of transgressions under the first covenant."
— chapters/the-blood.ts § 'Seven provisions'; cf. explorers/blood.ts seven-provisions-of-christs-blood.

**C4-N10** `[APPROVED — quoted/condensed]`
"The former sacrifices could not take away sins; Christ appeared to put away sin by the sacrifice of Himself — one offering, once for all, obtaining eternal redemption. The cross and resurrection are the decisive redemptive events."
— timeline.ts tl-14-cross-resurrection (description); cf. chapters/the-blood.ts § 'The conscience and the once-for-all offering'. Scriptures: Hebrews 9:26; Hebrews 10:10–14; 1 Corinthians 15:3–4 (KJV).

### Chapter 5 — The Priesthood (ev-atlas-05-priesthood)

**C5-N1** `[APPROVED — quoted/condensed]`
"The king of Salem and priest of the Most High God blessed Abraham, who gave him tithes. Hebrews 7 interprets his titles as righteousness and peace and uses the absence of recorded genealogy to present a likeness to the Son of God. His precise identity should not be asserted beyond Scripture."
— chapters/priesthood.ts § 'Melchizedek'; cf. explorers/priesthood.ts priesthood-melchizedek. Safeguard §10, G14.

**C5-N2** `[APPROVED — quoted verbatim]`
"The Aaronic priesthood belonged to the tribe of Levi, but not every Levite was an Aaronic priest. The high priest bore Israel's names on his garments (Exodus 28). The earthly sanctuary and repeated offerings represented an appointed but limited administration."
— chapters/priesthood.ts § 'Aaron and Levi'.

**C5-N3** `[APPROVED — quoted verbatim]`
"Jesus descended from Judah, not Levi (Hebrews 7:14). His priesthood is after the order of Melchizedek, established by divine oath and the power of an endless life. The change of priesthood entails a change of law (Hebrews 7:12). 'Judahic' describes His tribal descent — it is not the formal name of His priestly order, and the atlas never presents it as one. In Him the royal and priestly offices are united: 'he shall sit and rule upon his throne; and he shall be a priest upon his throne' (Zechariah 6:13)."
— explorers/priesthood.ts priesthood-judah-order; cf. chapters/priesthood.ts § 'Judah and the eternal order'. Scriptures: Hebrews 7:14, 12; Zechariah 6:13 (KJV). Safeguard §10, G14.

**C5-N4** `[APPROVED — quoted verbatim]` **(pinned safeguard — never reword)**
"Christ entered heaven itself to appear in God's presence for us (Hebrews 9:24). The anchor of the soul belongs within the heavenly veil — 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil; whither the forerunner is for us entered, even Jesus, made an high priest for ever after the order of Melchisedec' (Hebrews 6:19-20) — not in the sea of human distress. The teaching diagram above places the anchor inside the veil; the visual is symbolic."
— explorers/priesthood.ts priesthood-within-the-veil; cf. chapters/priesthood.ts § 'Within the veil'; corrections.ts corr-anchor-within-veil; tests/biblical-atlas/atlas-theology.test.ts:273–286, 540–543; gallery.ts atlas-plate-05 ('The Anchor Within the Veil' banner). §10, G2. **In every frame, animation and still, the anchor is depicted WITHIN (inside) the veil — structural containment is tested (`insideZone` contains `data-element="anchor"`; `outsideZone` must not).**

**C5-N5** `[APPROVED — quoted/condensed]`
"Hebrews 6:13-18 concerns God's promise and oath to Abraham — two immutable things giving strong consolation to those who flee for refuge; the oath itself was sworn by the Lord in Genesis 22:16-18 ('By myself have I sworn'). Hebrews 7:20-22 concerns the priestly appointment oath: 'The Lord sware and will not repent, Thou art a priest for ever after the order of Melchisedec.' (Hebrews 7:21's quotation-form; Psalm 110:4 in its own KJV wording reads 'The LORD hath sworn, and will not repent'.)"
— explorers/priesthood.ts priesthood-two-oaths. Scriptures: Genesis 22:16–18; Hebrews 6:13–18; Hebrews 7:20–22; Psalm 110:4 (KJV).

**C5-N6** `[APPROVED — quoted verbatim]`
"The former priests stood daily offering sacrifices. Christ offered one sacrifice for sins and sat down (Hebrews 10:11-14). His sacrifice is not repeated, yet He ever lives to intercede (Hebrews 7:25). His continuing intercession is not another sacrifice. Believers approach the throne of grace for mercy and help because their High Priest is merciful and faithful (Hebrews 4:14-16)."
— explorers/priesthood.ts priesthood-finished-continuing; cf. chapters/priesthood.ts § 'Finished sacrifice, continuing ministry'. Safeguard §10, G6 ('not repeated' + 'ever lives to intercede').

**C5-N7** `[DRAFT CONNECTIVE — requires authorial approval]`
"The priests of old stood, because their work was never done. Christ sat down — and still He prays."

**C5-N8** `[APPROVED — quoted verbatim]`
"Believers offer spiritual sacrifices through Jesus Christ (1 Peter 2:5,9). Worship, thanksgiving, generosity and obedient service are responses to redemption, not payments for forgiveness."
— chapters/priesthood.ts § 'A royal priesthood'; cf. explorers/priesthood.ts priesthood-royal-priesthood.

**C5-N9** `[APPROVED — quoted/condensed]`
"Christ entered heaven itself to appear in God's presence for us. The anchor of the soul enters within the heavenly veil, where Jesus has entered as Forerunner; His sacrifice is completed while His everlasting priesthood continues."
— timeline.ts tl-15-ascension-priesthood (description). Scriptures: Acts 1:9–11; Hebrews 9:24; Hebrews 6:19–20; Hebrews 7:25 (KJV).

### Chapter 6 — The Dwelling of God (ev-atlas-06-dwelling-of-god)

**C6-N1** `[APPROVED — quoted verbatim]`
"God is omnipresent (Psalm 139), yet Scripture describes particular manifestations of His presence. Eden portrays fellowship disrupted by sin. The guarded entrance anticipates, as a teaching parallel, the question of access to God."
— chapters/dwelling-of-god.ts § 'Presence and fellowship'; cf. explorers/dwelling.ts dwelling-omnipresence-vs-manifestation, dwelling-eden. Safeguard §10, G15 (omnipresence vs manifestation distinction).

**C6-N2** `[APPROVED — quoted verbatim]`
"Jacob encountered God at Bethel and called it the house of God (Genesis 28:10–22). Jesus' reference to angels ascending and descending upon the Son of Man (John 1:51) directs attention to Himself as the meeting point of heaven and earth."
— chapters/dwelling-of-god.ts § 'Bethel and the patriarchs'; cf. explorers/dwelling.ts dwelling-bethel.

**C6-N3** `[APPROVED — quoted verbatim]`
"God delivered Israel to bring them to Himself (Exodus 19:4) and commanded 'let them make me a sanctuary; that I may dwell among them' (Exodus 25:8). The glory filled the tabernacle (Exodus 40:34-38) and later the temple (2 Chronicles 5:11-14). Solomon's Temple was a fixed earthly sanctuary, not an eternal building or a permanent limitation of God's presence — even Solomon acknowledged that heaven cannot contain God (1 Kings 8:27)."
— explorers/dwelling.ts dwelling-tabernacle-temple; cf. chapters/dwelling-of-god.ts § 'Tabernacle and Temple'; corrections.ts corr-temple-fixed-sanctuary; gallery.ts atlas-plate-06 (v3 quotation now verbatim KJV — 'the heaven and heaven of heavens cannot contain thee', 1 Kings 8:27). Scripture: 1 Kings 8:27 (KJV).

**C6-N4** `[APPROVED — quoted verbatim]`
"John 1:14 announces that the Word became flesh and dwelt (tabernacled) among us. Jesus identified His body as the temple (John 2:19-22). In Him dwells all the fullness of the Godhead bodily (Colossians 2:9)."
— explorers/dwelling.ts dwelling-word-tabernacled; cf. chapters/dwelling-of-god.ts § 'The Word tabernacled among us'; pinned KJV string 'the eternal Word was made flesh, and dwelt among us' (tests/biblical-atlas/atlas-theology.test.ts:494).

**C6-N5** `[APPROVED — quoted verbatim]` **(safeguard sentence may not be cut)**
"At Pentecost the disciples were filled with the Holy Spirit (Acts 2). The believer's body is a temple of the Holy Ghost (1 Corinthians 6:19–20); the Church collectively is a habitation of God through the Spirit (Ephesians 2:19–22). This does not make believers divine by nature."
— chapters/dwelling-of-god.ts § 'The Spirit and the Church'; cf. timeline.ts tl-16-pentecost-church ("this does not make believers divine by nature"); explorers/dwelling.ts dwelling-spirit-and-church. §10, G8.

**C6-N6** `[DRAFT CONNECTIVE — requires authorial approval]`
"From a garden, to a tent, to a temple, to a Person, to a people — the dwelling place of God moves closer, and deeper, at every stage."

**C6-N7** `[APPROVED — quoted verbatim]`
"Revelation 21:22 declares that God and the Lamb are the temple of the New Jerusalem. The movement is from fellowship disrupted, through appointed sanctuary and incarnation, to indwelling and everlasting fellowship. The redeemed shall see His face (Revelation 22:4)."
— explorers/dwelling.ts dwelling-city-without-temple; cf. chapters/dwelling-of-god.ts § 'The city without a temple'.

**C6-N8** `[APPROVED — quoted/condensed]`
"The Tabernacle expressed God's desire to dwell among His people. Its furnishings and priestly service taught holiness, worship and appointed access. … The glory filling these sanctuaries anticipates, as a teaching parallel, the Spirit filling believers at Pentecost."
— chapters/dwelling-of-god.ts § 'From sanctuary to spiritual habitation'.

### Chapter 7 — Salvation (ev-atlas-07-salvation)

**C7-N1** `[APPROVED — quoted verbatim]`
"Sin brings guilt, alienation, bondage and death. Suffering and sickness belong to the fallen creation, but Scripture does not attribute every individual illness to personal sin (John 9:1-3). Salvation addresses guilt, dominion and ultimately the presence of sin."
— explorers/salvation.ts salvation-human-condition; cf. chapters/salvation.ts § 'The human condition'.

**C7-N2** `[APPROVED — quoted verbatim]`
"Noah found grace, received divine instruction and obeyed by faith (Genesis 6:8-22; Hebrews 11:7). God shut him in the Ark (Genesis 7:16). Eight souls were preserved through the flood. Noah's altar followed deliverance, and the covenant promised preservation of earthly life (Genesis 8:20-22; 9:8-17)."
— explorers/salvation.ts salvation-noahs-refuge; cf. chapters/salvation.ts § 'Noah's refuge'; timeline.ts tl-05-noah-preservation.

**C7-N3** `[APPROVED — quoted verbatim]` **(pinned safeguard — never reword)**
"First Peter 3:18-22 explicitly connects Noah's deliverance with baptism and Christ's resurrection. Calling Christ the 'Ark of Salvation' is an illustrative analogy, not a formal biblical title. The Ark preserved mortal life; Christ gives eternal life. The analogy does not promise immunity from earthly suffering."
— explorers/salvation.ts salvation-greater-refuge; cf. chapters/salvation.ts § 'The greater refuge'; explorer qualifications: "'Ark of Salvation' is an illustrative analogy, never presented as an explicit biblical title for Christ"; "Salvation does not imply immunity from all present earthly suffering" (tests/biblical-atlas/atlas-theology.test.ts:330–331); gallery.ts atlas-plate-07 (explicit on-plate label). §10, G3/G7. **The on-plate label must be legible on screen when the plate is shown.**

**C7-N4** `[APPROVED — quoted verbatim]` **(pinned safeguard — never reword)**
"God confirmed His promise by oath, giving two immutable things in which it is impossible for God to lie (Hebrews 6:13-18). The controlling image: 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil' (Hebrews 6:19). The anchor is secured within the heavenly veil, where Jesus has entered as Forerunner — not in the sea of human distress."
— explorers/salvation.ts salvation-anchor-of-hope; cf. chapters/salvation.ts § 'The anchor of hope' ("Its anchor is secured within the heavenly veil, where Jesus has entered. … Hebrews 6:18–20 supplies the controlling image"). §10, G2.

**C7-N5** `[DRAFT CONNECTIVE — requires authorial approval]`
"The storm rages. The sea does not calm. But the anchor holds — and it holds where the Forerunner has already entered."

**C7-N6** `[APPROVED — quoted verbatim]`
"Redemption, forgiveness, justification, reconciliation, regeneration, sanctification and glorification describe complementary dimensions of salvation. Grace through faith is the basis; good works are its fruit (Ephesians 2:8-10). The resurrection of the body remains a future hope (Romans 8:23)."
— explorers/salvation.ts salvation-fullness; cf. chapters/salvation.ts § 'The fullness of salvation'. Threefold framework label (on-screen caption required): "The threefold salvation framework — theological teaching categories, not an explicit biblical triad" (explorers/salvation.ts threefold-salvation-framework; tests atlas-theology.test.ts:321).

**C7-N7** `[APPROVED — quoted verbatim]` (on-screen KJV cards, narrated)
"Saved from sin's penalty — justification: 'Being now justified by his blood, we shall be saved from wrath through him' (Romans 5:9). Being delivered from sin's power — sanctification: 'Sin shall not have dominion over you' (Romans 6:14). Ultimately delivered from sin's presence — glorification: 'Waiting for the adoption, to wit, the redemption of our body' (Romans 8:23)."
— explorers/salvation.ts threefold-salvation-framework (items, notes; KJV).

**C7-N8** `[APPROVED — quoted verbatim]`
"God delivers believers from the power of darkness into the kingdom of His dear Son (Colossians 1:13-14). Christ's continuing intercession sustains hope, and the inheritance is reserved in heaven (1 Peter 1:3-5). The believer may encounter storms, grief and suffering while remaining anchored in hope; the promise is not that every storm disappears, but that the risen Forerunner has entered God's presence."
— explorers/salvation.ts salvation-darkness-to-inheritance; pinned strings: 'who have fled for refuge to lay hold upon the hope set before us' (Hebrews 6:18); "Kept by the power of God through faith unto salvation (1 Peter 1:5); eternal life, never perishing (John 10:28)"; 'An inheritance incorruptible, and undefiled, and that fadeth not away, reserved in heaven for you' (1 Peter 1:4) (tests/atlas-theology.test.ts:555–557; explorers/salvation.ts comparison table). §10, G7.

**C7-N9** `[APPROVED — quoted/condensed]`
"Christ's salvation reaches deeper: forgiveness addresses guilt, regeneration brings new life, sanctification transforms conduct, and resurrection brings the redemption of the body."
— chapters/salvation.ts § 'Refuge, resurrection and inheritance'; cf. Noah's deliverance followed by worship, "Yet the flood did not remove the sinful condition of humanity."

### Chapter 8 — The Kingdom of God (ev-atlas-08-kingdom-of-god)

**C8-N1** `[APPROVED — quoted verbatim]` **(pinned safeguard — never reword)**
"God's sovereignty was never lost: 'The LORD hath prepared his throne in the heavens; and his kingdom ruleth over all' (Psalm 103:19). Adam received delegated dominion and responsibility (Genesis 1:26-28). The fall corrupted humanity's exercise of that stewardship. Scripture describes Satan's limited influence, but does not explicitly teach that Adam legally transferred ownership of the earth to him."
— explorers/kingdom.ts kingdom-sovereignty-and-stewardship; cf. chapters/kingdom-of-god.ts § 'Sovereignty and stewardship'; corrections.ts corr-sovereignty-never-lost; gallery.ts atlas-plate-08 panel 2 author-mandated wording: "Through disobedience, humanity's delegated dominion became affected by sin, death and bondage. God's sovereignty was never lost." §10, G16.

**C8-N2** `[APPROVED — quoted/condensed]`
"Melchizedek unites kingship and priesthood in the biblical pattern. Abraham received promises involving kings; Israel was called a kingdom of priests (Exodus 19:6). David's covenant establishes the hope of an everlasting throne, fulfilled in Christ."
— chapters/kingdom-of-god.ts § 'The royal promise'; cf. explorers/kingdom.ts kingdom-royal-promise; timeline.ts tl-10-david-kingdom.

**C8-N3** `[APPROVED — quoted verbatim]`
"Jesus proclaimed the kingdom and demonstrated its authority through teaching, healing, deliverance and forgiveness. Matthew 12:28 identifies His casting out demons by the Spirit as evidence of the kingdom's arrival. His kingdom is not derived from this world (John 18:36)."
— explorers/kingdom.ts kingdom-revealed; cf. chapters/kingdom-of-god.ts § 'The kingdom revealed'; timeline.ts tl-13-earthly-ministry.

**C8-N4** `[APPROVED — quoted verbatim]`
"The resurrection and ascension reveal Jesus as exalted Lord (Acts 2:29–36). All authority belongs to Him (Matthew 28:18). Believers already belong to His kingdom, yet pray for its fullness to come (Matthew 6:10)."
— chapters/kingdom-of-god.ts § 'The enthroned Christ'; cf. explorers/kingdom.ts kingdom-enthroned-christ.

**C8-N5** `[APPROVED — quoted verbatim]`
"Righteousness, peace and joy in the Holy Ghost characterise the kingdom (Romans 14:17). Kingdom citizenship calls for faithful stewardship, mercy, holiness and witness, not a guarantee of earthly prosperity or partisan power."
— chapters/kingdom-of-god.ts § 'Kingdom living'; cf. explorers/kingdom.ts kingdom-living.

**C8-N6** `[APPROVED — quoted verbatim]` **(Rapture placement — pinned)**
"The dead in Christ rise first; then living believers are caught up together with them in the clouds to meet the Lord in the air — the blessed hope of the Church, placed before the revelation of Christ in glory to reign (author's prophetic framework: front-matter master timeline v2, stage 15)."
— timeline.ts tl-17-rapture (description, verbatim; sequence 17, era 'Church'). Scriptures: 1 Thessalonians 4:16–17; 1 Corinthians 15:51–52 (KJV). On screen: image1_v2.png stage 15 THE RAPTURE before stage 16 THE SECOND COMING (gallery.ts front-matter plate description; tests/biblical-atlas/atlas-gallery-resources.test.ts:117; tests/atlas-import.test.ts:123). §10, G5.

**C8-N7** `[DRAFT CONNECTIVE — requires authorial approval]`
"The Church's blessed hope comes first; then the King returns in glory. The atlas keeps that order — and keeps the disputed questions honestly open."

**C8-N8** `[APPROVED — quoted verbatim]` **(millennium safeguard — never reword)**
"Christ will return, evil will be judged and death will be defeated (1 Corinthians 15:24-28; Revelation 19-22). Christian traditions differ on the sequence of the millennium: Revelation 20's thousand years is read variously (for example, as a future earthly reign, as the present church age, or as a symbolic number of completeness), and these positions are identified here as interpretations in disagreement — none is presented as universally established. The central certainty is Christ's everlasting reign and the final victory of God."
— explorers/kingdom.ts kingdom-consummation; cf. chapters/kingdom-of-god.ts § 'The coming consummation'; timeline.ts tl-18-return-of-christ ("Christian traditions differ on the sequence of the millennium; the central certainty is Christ's everlasting reign and the final victory of God"); tests/atlas-theology.test.ts:338–344. §10, G17.

**C8-N9** `[APPROVED — quoted/condensed]`
"The kingdom is revealed in the person and works of Jesus. … Believers are transferred into the kingdom of the beloved Son, yet still pray for God's will to be done on earth. Kingdom ethics therefore concern righteousness, mercy, faithful witness and obedience rather than political domination."
— chapters/kingdom-of-god.ts § 'The kingdom already revealed and still awaited'.

### Chapter 9 — Paradise Lost to Paradise Restored (ev-atlas-09-paradise-restored)

**C9-N1** `[APPROVED — quoted verbatim]`
"Genesis opens with the creation of heaven and earth. Revelation closes with a new heaven and new earth. Redemption culminates not merely in escape from the world but in God's promised renewal."
— chapters/paradise-restored.ts § 'Creation and new creation'; cf. explorers/paradise.ts paradise-creation-and-new-creation; timeline.ts tl-19-new-creation ("redemption culminates in promised renewal, not merely escape from the world").

**C9-N2** `[APPROVED — quoted verbatim]` **(sun/moon safeguard — never reword)**
"Genesis 1 introduces light; Revelation 21:23 describes the city illuminated by God's glory and the Lamb. The tree of life, guarded after the fall, appears again in Revelation 22:2. The river of Eden and the river of life form a striking canonical parallel. Note the precise wording: the city 'had no need of the sun, neither of the moon, to shine in it' — this states the city's needlessness of them, not that these celestial bodies necessarily cease to exist."
— explorers/paradise.ts paradise-light-and-life; cf. chapters/paradise-restored.ts § 'Light and life'; corrections.ts corr-sun-moon-no-need; gallery.ts atlas-plate-09 ("Revelation 21:23 says the city has no need of sun or moon, not that these necessarily cease to exist"); pinned KJV: 'for the glory of God did lighten it, and the Lamb is the light thereof' (tests/atlas-theology.test.ts:573). §10, G18.

**C9-N3** `[APPROVED — quoted verbatim]` **(marriage-parallel safeguard — never reword)**
"The marriage of Adam and Eve introduces human companionship; Revelation 19 celebrates the marriage of the Lamb — an illustrative theological connection, not a claim that Eden's marriage is a formal prophecy. The redeemed reign forever (Revelation 22:5), fulfilling the hope of righteous stewardship under God."
— explorers/paradise.ts paradise-marriage-and-dominion; mirrored in chapters/paradise-restored.ts § 'Marriage and dominion' (TR-13). §10, G19.

**C9-N4** `[APPROVED — quoted/condensed]`
"The serpent's deception, the curse and death mark the tragedy of Genesis 3. Revelation 20–22 announces the defeat of evil, the end of death and the absence of the curse. These parallels illuminate the scope of redemption."
— chapters/paradise-restored.ts § 'Serpent, curse and death'; cf. explorers/paradise.ts paradise-serpent-curse-death.

**C9-N5** `[APPROVED — quoted verbatim]`
"God dwells with His people, wipes away all tears and makes all things new (Revelation 21:3-5). The final city exceeds a simple return to Eden (the atlas's interpretive comparison; warrant: Revelation 21:22 — 'And I saw no temple therein: for the Lord God Almighty and the Lamb are the temple of it'): the Lamb is central, the redeemed see God's face, and fellowship is everlasting (Revelation 22:3-4)."
— explorers/paradise.ts paradise-presence-restored; cf. chapters/paradise-restored.ts § 'The presence restored'. §10, G20.

**C9-N6** `[APPROVED — quoted/condensed]` (on-screen list, narrated in part)
"Ten canonical parallels: Creation and new creation; light and the Lamb's glory; entrusted dominion and everlasting reign; the tree of life and restored access; Eden's river and the river of life; marriage and the marriage of the Lamb; the serpent and the defeat of evil; the curse and its removal; death and its abolition; disrupted fellowship and the unveiled presence of God."
— chapters/paradise-restored.ts § 'Ten canonical parallels' (a canonical teaching framework; caption required on screen).

**C9-N7** `[DRAFT CONNECTIVE — requires authorial approval]`
"What was lost in a garden is not merely recovered in a city — it is surpassed. The parallels are not decoration; they are the shape of the whole Bible."

**C9-N8** `[APPROVED — quoted verbatim]`
"God dwells with His people, wipes away tears and makes all things new. God and the Lamb are the temple of the New Jerusalem, and the redeemed shall see His face."
— timeline.ts tl-19-new-creation (description, condensed to its first and third clauses — wording unchanged). Scriptures: Revelation 21:1–5; Revelation 22:1–5 (KJV).

### Chapter 10 — Jesus Christ — The Centre (ev-atlas-10-jesus-christ-the-centre)

**C10-N1** `[APPROVED — quoted verbatim]`
"All things were made through Him (John 1:3). Colossians 1:15–20 presents Christ as Creator, Sustainer, Head of the Church and the One through whom reconciliation is accomplished. The entire redemptive panorama finds its unity in Him."
— chapters/jesus-christ-the-centre.ts § 'The eternal Word'.

**C10-N2** `[APPROVED — quoted verbatim]`
"Christ is the Lamb of God who takes away the sin of the world (John 1:29). His blood obtains eternal redemption; His New Covenant brings inward transformation, relationship, knowledge and forgiveness. He is both the offering and the everlasting High Priest."
— chapters/jesus-christ-the-centre.ts § 'The Lamb and Mediator'. Scripture: John 1:29 (KJV). (Note: at the Cross the Lamb takes away sin — Hebrews 9:26; the Moriah substitute remains **a ram — not a lamb**, §10, G1. The two must never be visually conflated in the Moriah scene.)

**C10-N3** `[APPROVED — quoted verbatim]`
"The empty tomb declares victory over death. Christ lives, intercedes, gives the Spirit and builds His Church. He is the author and finisher of faith (Hebrews 12:2). His people approach God through Him."
— chapters/jesus-christ-the-centre.ts § 'The risen and exalted Lord'.

**C10-N4** `[APPROVED — quoted verbatim]`
"The One who came for us and lives for us shall appear again (Hebrews 9:28). The resurrection, final judgment and new creation reveal the consummation of redemption. The Lamb is worthy of worship (Revelation 5:12)."
— chapters/jesus-christ-the-centre.ts § 'The returning King'; cf. timeline.ts tl-18-return-of-christ ("The One who came for us and lives for us shall appear again").

**C10-N5** `[APPROVED — quoted verbatim]`
"The Seed reveals His person; the covenants His promises; the blood His sacrifice; the priesthood His ministry; the dwelling His presence; salvation His deliverance; the kingdom His reign. From creation to eternity, Jesus Christ is the centre."
— chapters/jesus-christ-the-centre.ts § 'One eternal message'. (This is the documentary's thesis line; proposed as the closing narration of chapter 10 and as title-card text.)

**C10-N6** `[DRAFT CONNECTIVE — requires authorial approval]`
"Ten chapters. Seven threads. One Person. And now the final movement of the symphony — the rod sent forth from Zion, and the ark of refuge for the nations."

**C10-N7** `[APPROVED — quoted verbatim]`
"Christ came for us: redemption was accomplished through His obedient life, death and resurrection. Christ lives for us: He appears in God's presence and intercedes as the everlasting High Priest. Christ shall appear: salvation will be manifested in its glorious consummation. These three movements unite the historical accomplishment, present ministry and future hope of redemption."
— chapters/jesus-christ-the-centre.ts § 'He came, He lives, He shall appear'; cf. explorers/rod-of-his-strength.ts progression 'Redemption in three movements' ("Past — redemption accomplished (the cross, Hebrews 9:26)"; "Present — redemption administered (intercession and the Spirit, Hebrews 7:25; John 16:14)"; "Future — redemption consummated (the appearing, Hebrews 9:28)").

---

## 3. Scene-by-scene storyboard (text tables)

Conventions: Scene ids `Cx-Sy` / `PRO-Sy` (prologue) / `EPI-Sy` (epilogue). 'Narration ref' cites §2/§9 blocks. 'On-screen text' is exact proposed card text (KJV for Scripture; safeguard labels where required). Scripture column lists KJV references as registered in the cited modules — all references on screen must carry the 'KJV' identity marker (`ATLAS_DEFAULT_TRANSLATION`). Duration column is an editorial proposal (see §11, D1).

### Prologue (c. 4′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| PRO-S1 | Black; single point of light widens into starfield; slow push | C1-N1 (pre-roll, music only) | FROM CREATION TO ETERNITY — The Unfolding of God's Redemptive Purpose | Ephesians 1:4–10 | 0:45 |
| PRO-S2 | image1_v2.png front-matter master timeline (Rapture edition v2), full-frame reveal, 17 stages; camera drifts left→right | C1-N1 | Revised front-matter master timeline — Rapture edition (v2). Seventeen stages; THE RAPTURE stage 15 before THE SECOND COMING stage 16 | — | 0:50 |
| PRO-S3 | Seven thread motifs animate in (seed, covenant scroll, blood/altar, priestly breastplate, tent/temple, ark, crown) converging on a central light | C1-N6 | THE SEVEN THREADS — 'Each finds its centre in Jesus Christ' | John 1:1–3 | 1:00 |
| PRO-S4 | Title card over panorama; contents list of the ten chapters | C1-N2 (connective) | Ten chapters · One purpose · KJV throughout | — | 0:45 |

### Chapter 1 — The Master Timeline (c. 9′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C1-S1 | Chapter card over atlas-plate-01 (image2.png) | — | CHAPTER ONE — THE MASTER TIMELINE · The eternal purpose of God | — | 0:15 |
| C1-S2 | Deep-space/light imagery (NEW-01 request; no stock claims) | C1-N1 | 'Redemption is not an improvised response to the fall' | Ephesians 1:4–10; 2 Timothy 1:9; John 1:1–3 | 1:10 |
| C1-S3 | Eden tableau (NEW-02 request) — garden, light, the two trees; shadow enters at the Fall beat | C1-N3 | 'Created in God's image for fellowship and stewardship' | Genesis 1:26–28; Romans 5:12 | 1:30 |
| C1-S4 | Genesis 3:15 close-up: serpent/seed motif, captioned 'traditionally understood by Christians as the first announcement' | C1-N3 (tail) | The promised Seed — traditional Christian reading (caption required) | Genesis 3:15; Galatians 3:16 | 0:50 |
| C1-S5 | Milestone-chain motion graphic over image2.png: 17 milestones animate in order, Rapture before Return | C1-N4 | 'Selected theological milestones rather than a complete dated chronology' — NO DATES | — | 1:40 |
| C1-S6 | Rapture beat: image1_v2.png stage 15 zoom; clouds/meeting-in-the-air motif (NEW-03 request) | C1-N5 | THE RAPTURE — stage 15 · 'the catching away of the Church' · before THE SECOND COMING (stage 16) | 1 Thessalonians 4:16–17; 1 Corinthians 15:51–52 | 1:00 |
| C1-S7 | Seven-thread graphic reprise (PRO-S3 asset, expanded) | C1-N6 | THE SEVEN THREADS | — | 0:50 |
| C1-S8 | Altar-shadow montage (Levitical silhouettes) dissolving into cross silhouette | C1-N8 | SHADOW AND SUBSTANCE | Hebrews 10:1–18 | 0:50 |
| C1-S9 | Chapter close: plate 01 full frame; next-chapter tease | C1-N9 | 'The Church now witnesses to Him while awaiting His appearing' | Galatians 4:4–5 | 0:35 |

### Chapter 2 — The Promised Seed (c. 10′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C2-S1 | Chapter card over atlas-plate-02 (image12_v2.png, corrected edition v2) | — | CHAPTER TWO — THE PROMISED SEED · The prepared body and the fulfilled promise | — | 0:15 |
| C2-S2 | Split-frame: first Adam / last Adam motif (NEW-04 request) | C2-N1 | FIRST ADAM · LAST ADAM | Romans 5:12–21; 1 Corinthians 15:45–49 | 1:20 |
| C2-S3 | Lineage ribbon animates milestone-01-eve → milestone-11-jesus-christ (genealogies/milestones.ts) | C2-N2 | Selected redemptive lineage milestones — NOT consecutive generations | Galatians 3:16 | 1:40 |
| C2-S4 | Two scrolls side by side: Matthew 1 (via Solomon/Joseph) and Luke 3 (via Nathan/Heli) | C2-N3 | Luke's maternal-line reading: 'traditional, not explicitly stated by Luke' (caption required) | Matthew 1; Luke 3:23 | 1:20 |
| C2-S5 | Providence vignettes: Seth, Noah's flood, Isaac, Judah standing for Benjamin, Joseph in Egypt, Joash hidden | C2-N4 | 'ye thought evil against me; but God meant it unto good' | Genesis 44:18–34; Genesis 45:4–8; Genesis 50:20 | 2:00 |
| C2-S6 | Ruth/Joash/women-of-Matthew montage | C2-N6 | 'grace is not restricted to human prestige' | — | 1:00 |
| C2-S7 | Eight-word kinetic type: Planned, Prepared, Preserved, Promised, Protected, Projected, Propelled, Procured | C2-N7 | Eight devotional expressions — the author's devotional framework (caption required) | — | 0:50 |
| C2-S8 | Nativity: Bethlehem ('Beth-lehem' KJV spelling on cards); NO biological/mechanistic imagery | C2-N8 | 'conceived by the Holy Ghost and born of the virgin Mary' · 'Scripture supplies no chromosome count or genetic mechanism' (safeguard caption) | Luke 1:34–35; John 1:14; Micah 5:2; Galatians 4:4–5 | 1:30 |
| C2-S9 | Chapter close: plate 02 full frame | C2-N9 | 'Lo, I come to do thy will, O God' | Hebrews 2:14–15; Hebrews 10:5–10 | 0:40 |

### Chapter 3 — The Covenants of God (c. 10′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C3-S1 | Chapter card over atlas-plate-03 (image13_v2.png, corrected v2: Eden unnumbered context beside five principal covenants) | — | CHAPTER THREE — THE COVENANTS OF GOD · From promise to eternal inheritance | — | 0:15 |
| C3-S2 | Rainbow over receding floodwaters | C3-N1 | NOAHIC — sign: the rainbow · 'I do set my bow in the cloud' · 'Preservation of earthly life is not itself the removal of sin' | Genesis 9:8–17 (9:12–13) | 1:20 |
| C3-S3 | Starry sky over Abraham; circumcision motif handled with discretion (symbolic, non-graphic) | C3-N2 | ABRAHAMIC — sign: circumcision · 'my covenant shall be in your flesh' | Genesis 12:1–3; Genesis 15:6; Genesis 17:11–13; Galatians 3:17 | 1:30 |
| C3-S4 | Covenant-sign ledger graphic (five rows; Mosaic/Davidic/New sign cells read 'None identified/formally designated') | C3-N4 | NO INVENTED COVENANT SIGNS — Sabbath: perpetual sign (Ex 31:16–17) but 'Scripture does not formally label it the covenant sign'; Lord's Supper: memorial, not a designated covenant sign | Exodus 31:16–17; Luke 22:19; 1 Corinthians 11:23–26 | 1:30 |
| C3-S5 | Sinai: mountain, law tablets, tabernacle court; Aaron distinct from Moses | C3-N5 | MOSAIC — mediator: 'Moses mediated… Aaron served as high priest — distinct offices that are never merged' | Exodus 19:3–8; Exodus 24:1–8; Leviticus 16; Hebrews 10:1–4 | 1:30 |
| C3-S6 | David/throne motif; Nathan the prophet (captioned 'a messenger, not a covenant mediator') | C3-N6 | DAVIDIC — sign: none identified · 'whose reign has no end' | 2 Samuel 7:12–16; Luke 1:32–33 | 1:10 |
| C3-S7 | Jeremiah scroll → heart inscription animation; four provision cards | C3-N7, C3-N8 | NEW COVENANT — four provisions: transformation · relationship · knowledge · forgiveness · 'secured by Christ, not by the merit of the worshipper' | Jeremiah 31:31–34; Hebrews 8:6–13; Hebrews 7:22 | 1:40 |
| C3-S8 | Two-immutable-things motif: promise + oath; anchor line crossing INTO the veil (containment rule, §10 G2); Israel safeguard caption | C3-N9 | 'God hath not cast away his people' · grafted · without erasing Israel (caption required) | Hebrews 6:13–20; Romans 11 | 1:15 |
| C3-S9 | Chapter close: plate 03 full frame | — | — | — | 0:20 |

### Chapter 4 — The Blood (c. 10′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C4-S1 | Chapter card over atlas-plate-04 (image14.jpg — revised proof; ram + Genesis 22:13 lettering verified FINAL-011 §1) | — | CHAPTER FOUR — THE BLOOD · From sacrificial covering to eternal redemption | — | 0:15 |
| C4-S2 | Altar/fire motif; restrained, non-graphic | C4-N1 | 'the life of the flesh is in the blood… it is the blood that maketh an atonement for the soul' | Leviticus 17:11; Romans 6:23; John 10:17–18 | 1:20 |
| C4-S3 | Coats of skins scene — captioned as illustrative interpretation | C4-N2 | 'reading the skins as the first sacrifice is an illustrative interpretation' (caption required) | Genesis 3:15, 21 | 1:00 |
| C4-S4 | Abel diptych: offering (Heb 11:4) | blood crying (Gen 4:10) — two distinct panels | C4-N3 | Two distinct testimonies — 'must not be conflated' | Hebrews 11:4; Genesis 4:10; Hebrews 12:24 | 1:00 |
| C4-S5 | Moriah: **A RAM caught in the thicket — never a lamb** (art direction locked; plate 04 already correct) | C4-N4 | 'behold behind him a ram caught in a thicket by his horns' · safeguard: 'a ram — not a lamb' | Genesis 22:13; Genesis 8:20 | 1:30 |
| C4-S6 | Passover night: doorposts, lintel; Exodus march | C4-N5 | 'Christ our passover is sacrificed for us' | Exodus 12:7, 13; 1 Corinthians 5:7; Exodus 24:8; Luke 22:20 | 1:30 |
| C4-S7 | Day of Atonement: slain goat + goat sent away; flour-offering inset | C4-N6 | 'Not every offering involved blood; Leviticus 5:11-13 provides a flour exception' | Leviticus 16; Hebrews 10:3–4; Leviticus 5:11–13 | 1:20 |
| C4-S8 | Cross (silhouette/restrained); single-offering motif: 'once for all' | C4-N7 | COVERING vs TAKING AWAY — the central distinction · kaphar: 'wider semantic range' · Romans 5:11 'atonement' = reconciliation (KJV) | Hebrews 9:26; Hebrews 10:10–14; Romans 5:11 | 1:30 |
| C4-S9 | Seven-provisions card stack | C4-N9 | Forgiveness · Justification · Cleansing · Reconciliation · Sanctification · Access · Eternal redemption | Ephesians 1:7; Romans 5:9; 1 John 1:7; Colossians 1:20–22; Hebrews 13:12; Hebrews 10:19–22; Hebrews 9:12, 15 | 1:00 |
| C4-S10 | Chapter close: plate 04 full frame | C4-N10 | 'The cross and resurrection are the decisive redemptive events' | 1 Corinthians 15:3–4 | 0:25 |

### Chapter 5 — The Priesthood (c. 10′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C5-S1 | Chapter card over atlas-plate-05 (image15_v2.png, corrected v2; banner 'The Anchor Within the Veil'; 'King and Everlasting High Priest' lettering) | — | CHAPTER FIVE — THE PRIESTHOOD · Aaron and the Law versus Christ after the order of Melchizedek | — | 0:15 |
| C5-S2 | Melchizedek meets Abraham: bread/wine, tithe; identity left open | C5-N1 | 'His precise identity should not be asserted beyond Scripture' (caption required) | Genesis 14:18–20; Hebrews 7:1–10 | 1:20 |
| C5-S3 | Aaronic service: garments with the names of Israel; sanctuary courts | C5-N2 | 'not every Levite was an Aaronic priest' | Exodus 28; Leviticus 8 | 1:10 |
| C5-S4 | Tribe map: Levi vs Judah; order-of-Melchizedek motif | C5-N3 | 'Judah' — tribal descent only, 'not the formal name of His priestly order' (caption required) | Hebrews 7:12, 14; Zechariah 6:13 | 1:20 |
| C5-S5 | **Anchor sequence (hero scene):** approved interactive-diagram zones rendered as motion graphics — sea of distress OUTSIDE, veil boundary, anchor INSIDE the veil; chain reaches the anchor within | C5-N4 | 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil; whither the forerunner is for us entered, even Jesus, made an high priest for ever after the order of Melchisedec' · visual is symbolic | Hebrews 6:19–20; Hebrews 9:24 | 2:00 |
| C5-S6 | Two-oaths diptych: Genesis 22 oath ('By myself have I sworn') | Hebrews 7 appointment oath | C5-N5 | 'The Lord sware and will not repent, Thou art a priest for ever after the order of Melchisedec.' (Hebrews 7:21 quotation-form; Psalm 110:4 KJV: 'The LORD hath sworn, and will not repent') | Genesis 22:16–18; Hebrews 6:13–18; Hebrews 7:20–22; Psalm 110:4 | 1:30 |
| C5-S7 | Standing priests (repeated offerings) vs Christ seated — contrast cut | C5-N6 | 'His sacrifice is not repeated, yet He ever lives to intercede' · 'His continuing intercession is not another sacrifice' | Hebrews 10:11–14; Hebrews 7:25; Hebrews 4:14–16 | 1:30 |
| C5-S8 | Royal priesthood: believers' worship/service montage | C5-N8 | 'responses to redemption, not payments for forgiveness' | 1 Peter 2:5, 9 | 1:00 |
| C5-S9 | Chapter close: plate 05 full frame; ascension cloud motif | C5-N9 | Ascension & heavenly priesthood | Acts 1:9–11; Hebrews 7:25 | 0:35 |

### Chapter 6 — The Dwelling of God (c. 9′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C6-S1 | Chapter card over atlas-plate-06 (image16_v3.png, corrected v3, ACCEPTED AS FINAL EDITION — no v4 required; 1 Kings 8:27 verbatim KJV panel; 'A fixed earthly sanctuary' heading) | — | CHAPTER SIX — THE DWELLING OF GOD · From Eden to everlasting fellowship | — | 0:15 |
| C6-S2 | Cosmos → particular-manifestation contrast: starfield narrows to Eden | C6-N1 | Omnipresence (Ps 139) vs particular manifestations — teaching distinction (caption required) | Psalm 139 | 1:10 |
| C6-S3 | Bethel: Jacob's stone, ladder with angels ascending/descending | C6-N2 | 'the house of God' · John 1:51 — Christ the meeting point of heaven and earth | Genesis 28:10–22; John 1:51 | 1:20 |
| C6-S4 | Tabernacle among the tribes; cloud by day, fire by night; Temple build; glory fills | C6-N3 | 'let them make me a sanctuary; that I may dwell among them' · 'a fixed earthly sanctuary, not an eternal building' · 'the heaven and heaven of heavens cannot contain thee' | Exodus 19:4; Exodus 25:8; Exodus 40:34–38; 2 Chronicles 5:11–14; 1 Kings 8:27 | 2:00 |
| C6-S5 | Incarnation: Word-tabernacled motif (tent imagery over nativity light) | C6-N4 | 'the eternal Word was made flesh, and dwelt among us' | John 1:14; John 2:19–22; Colossians 2:9 | 1:20 |
| C6-S6 | Pentecost: wind/fire; temple-of-the-Holy-Ghost motif over gathered believers | C6-N5 | 'This does not make believers divine by nature' (safeguard caption required) | Acts 2:1–4; 1 Corinthians 6:19–20; Ephesians 2:19–22 | 1:30 |
| C6-S7 | New Jerusalem: city without a temple; face-to-face motif | C6-N7 | 'God and the Lamb are the temple of the New Jerusalem' · 'The redeemed shall see His face' | Revelation 21:22; Revelation 22:4 | 1:20 |
| C6-S8 | Chapter close: plate 06 full frame; eight-stage dwelling progression strip | C6-N8 | From sanctuary to spiritual habitation | — | 0:35 |

### Chapter 7 — Salvation (c. 10′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C7-S1 | Chapter card over atlas-plate-07 (image17_v2.png, corrected v2; explicit on-plate label 'Ark of Salvation is an illustrative analogy, not a formal biblical title for Christ' — must remain legible) | — | CHAPTER SEVEN — SALVATION · From the Ark of Noah to the Ark of Salvation | — | 0:20 |
| C7-S2 | Fallen-world montage (restrained): guilt/alienation/bondage motifs; John 9 scene | C7-N1 | 'Scripture does not attribute every individual illness to personal sin' (caption required) | Romans 3:23; Romans 6:23; John 9:1–3 | 1:20 |
| C7-S3 | Ark build → flood → 'God shut him in' → eight souls → altar → rainbow | C7-N2 | 'Noah found grace in the eyes of the LORD' · eight souls preserved | Genesis 6:8–22; Genesis 7:16; Genesis 8:20–22; Hebrews 11:7; 1 Peter 3:20 | 2:00 |
| C7-S4 | Ark→Christ analogy panel (plate 07 comparison table animated row by row) | C7-N3 | 'Calling Christ the "Ark of Salvation" is an illustrative analogy, not a formal biblical title' · 'The analogy does not promise immunity from earthly suffering' (both safeguard captions required) | 1 Peter 3:18–22; John 10:28; Hebrews 6:18 | 1:40 |
| C7-S5 | **Anchor of hope (hero scene):** stormy sea, vessel, anchor-line rising THROUGH the sea INTO the heavenly veil — anchor ends INSIDE the veil (containment rule; chain direction per approved plate 05/07 art) | C7-N4, C7-N5 | 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil' · 'not in the sea of human distress' | Hebrews 6:13–20 | 2:00 |
| C7-S6 | Fullness-of-salvation card sequence; threefold framework with label | C7-N6, C7-N7 | 'theological teaching categories, not an explicit biblical triad' (label required) · penalty/power/presence | Romans 5:9; Romans 6:14; Romans 8:23; Ephesians 2:8–10 | 1:30 |
| C7-S7 | Darkness→kingdom transition; inheritance motif; storms continue but anchor holds | C7-N8 | 'Kept by the power of God through faith unto salvation' · 'An inheritance incorruptible, and undefiled, and that fadeth not away, reserved in heaven for you' | Colossians 1:13–14; 1 Peter 1:3–5; Hebrews 7:25 | 1:20 |
| C7-S8 | Chapter close: plate 07 full frame | C7-N9 | Refuge, resurrection and inheritance | — | 0:30 |

### Chapter 8 — The Kingdom of God (c. 11′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C8-S1 | Chapter card over atlas-plate-08 (image18_v2.png, corrected v2; panel 2 author-mandated wording verbatim) | — | CHAPTER EIGHT — THE KINGDOM OF GOD · From entrusted dominion to everlasting reign | — | 0:15 |
| C8-S2 | Throne-in-the-heavens over the earth; delegated dominion (Eden stewardship reprise) | C8-N1 | Panel-2 wording (author-mandated, verbatim): 'Through disobedience, humanity's delegated dominion became affected by sin, death and bondage. God's sovereignty was never lost.' · no legal-transfer claim (caption) | Psalm 103:19; Genesis 1:26–28 | 1:30 |
| C8-S3 | Melchizedek king-priest reprise; 'kingdom of priests' at Sinai; David's throne | C8-N2 | 'a kingdom of priests' | Exodus 19:6; 2 Samuel 7 | 1:20 |
| C8-S4 | Ministry montage: teaching, healing, deliverance, forgiveness | C8-N3 | 'His kingdom is not derived from this world' | Matthew 12:28; John 18:36; Luke 4:18–21 | 1:30 |
| C8-S5 | Enthronement: ascension → right hand → authority | C8-N4 | 'All authority belongs to Him' · already / not yet (caption) | Acts 2:29–36; Matthew 28:18; Matthew 6:10 | 1:10 |
| C8-S6 | Kingdom living: righteousness/peace/joy; service and witness — NOT prosperity or partisan power imagery | C8-N5 | 'not a guarantee of earthly prosperity or partisan power' (caption required) | Romans 14:17 | 1:10 |
| C8-S7 | **Rapture sequence:** image1_v2.png stage 15; dead-in-Christ rise; caught up in clouds; meeting in the air | C8-N6 | THE RAPTURE — 'the catching away of the Church' · stage 15, BEFORE THE SECOND COMING (stage 16) · author's prophetic framework (caption required) | 1 Thessalonians 4:16–17; 1 Corinthians 15:51–52 | 1:40 |
| C8-S8 | Return in glory: Rider on the white horse (restrained, non-violent framing; judgment announced, not choreographed) | C8-N7, C8-N8 | 'Christian traditions differ on the sequence of the millennium… none is presented as universally established' (caption required) · 'The central certainty is Christ's everlasting reign and the final victory of God' | Hebrews 9:28; Revelation 19:11–16; 1 Corinthians 15:24–28; Revelation 20 | 1:50 |
| C8-S9 | Chapter close: plate 08 full frame | C8-N9 | The kingdom already revealed and still awaited | — | 0:30 |

### Chapter 9 — Paradise Lost to Paradise Restored (c. 9′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C9-S1 | Chapter card over atlas-plate-09 (image19.jpg; ten canonical parallels; Rev 21:23 'no need' wording verbatim — FINAL-011 §1) | — | CHAPTER NINE — PARADISE LOST TO PARADISE RESTORED · The beginning and the glorious consummation | — | 0:15 |
| C9-S2 | Diptych wipe: Genesis 1 creation | Revelation 21 new creation | C9-N1 | 'Redemption culminates… in God's promised renewal' | Genesis 1:1; Revelation 21:1 | 1:10 |
| C9-S3 | Light sequence: 'Let there be light' → city lit by glory; tree of life; river pair | C9-N2 | 'had no need of the sun, neither of the moon, to shine in it' — needlessness, 'not that these celestial bodies necessarily cease to exist' (caption required) · 'for the glory of God did lighten it, and the Lamb is the light thereof' | Genesis 1:3–5; Revelation 21:23; Revelation 22:1–2 | 1:40 |
| C9-S4 | Marriage motifs: Eden companionship | marriage of the Lamb — captioned as illustrative connection | C9-N3 | 'an illustrative theological connection, not a claim that Eden's marriage is a formal prophecy' (caption required) | Genesis 2:18–24; Revelation 19:6–9; Revelation 22:5 | 1:20 |
| C9-S5 | Serpent/curse/death sequence → defeat of evil, end of death, no curse | C9-N4 | These parallels illuminate the scope of redemption | Genesis 3; Revelation 20–22 | 1:30 |
| C9-S6 | Presence restored: dwelling, tears wiped, all things new; face-to-face | C9-N5 | 'And I saw no temple therein: for the Lord God Almighty and the Lamb are the temple of it' · final city 'exceeds a simple return to Eden (the atlas's interpretive comparison; warrant: Revelation 21:22)' (caption required) | Revelation 21:3–5, 22; Revelation 22:3–4 | 1:40 |
| C9-S7 | Ten-parallels kinetic list (plate 09 rows animate) | C9-N6 | TEN CANONICAL PARALLELS — a canonical teaching framework | — | 1:10 |
| C9-S8 | Chapter close: plate 09 full frame | C9-N7, C9-N8 | — | Revelation 21:1–5; Revelation 22:1–5 | 0:35 |

### Chapter 10 — Jesus Christ — The Centre (c. 9′)

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| C10-S1 | Chapter card over atlas-plate-10 (image20.jpg; seven themes centred on Christ — FINAL-011 §1) | — | CHAPTER TEN — JESUS CHRIST — THE CENTRE · The Alpha and the Omega | — | 0:15 |
| C10-S2 | Creation-through-the-Word reprise (PRO-S1 asset); Colossians hymn structure | C10-N1 | Creator · Sustainer · Head of the Church · Reconciler | John 1:3; Colossians 1:15–20 | 1:20 |
| C10-S3 | Lamb & Mediator: offering and priesthood united (C5 motifs reprise; Moriah ram NOT re-shown as lamb — §10 G1) | C10-N2 | 'the Lamb of God which taketh away the sin of the world' (caption KJV) · perfect sacrifice distinction (corr-perfect-sacrifice-distinction) | John 1:29; Hebrews 9:26; Hebrews 10:10–14; 2 Samuel 7:12–16 | 1:30 |
| C10-S4 | Resurrection light; ascension; Spirit given; Church built | C10-N3 | 'author and finisher of faith' | Hebrews 12:2 | 1:20 |
| C10-S5 | Return & consummation montage (C8-S8 asset reprise, extended); worship of the Lamb | C10-N4 | 'The Lamb is worthy of worship' | Hebrews 9:28; Revelation 5:12 | 1:30 |
| C10-S6 | Seven threads converge on the centre (full-circle graphic; plate 10 composition) | C10-N5 | 'From creation to eternity, Jesus Christ is the centre' (thesis title card) | — | 1:20 |
| C10-S7 | Three-movement card: HE CAME · HE LIVES · HE SHALL APPEAR | C10-N7 | Past accomplished · Present administered · Future consummated | Hebrews 9:26, 28; Hebrews 7:25; John 16:14 | 1:20 |
| C10-S8 | Transition to epilogue: dove motif enters frame edge (EPI asset tease) | C10-N6 (connective) | EPILOGUE — THE ROD OF HIS STRENGTH AND THE ARK OF SALVATION | — | 0:25 |

### Epilogue — The Rod of His Strength and the Ark of Salvation (c. 10′)

Full narration and rationale in §9. Storyboard summary (scene detail in §9.3):

| Scene | Visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| EPI-S1 | atlas-plate-11 (epilogue-panorama-rod-dove_v1.png) slow reveal — approved master panorama | EPI-N1 | 'Approved master panorama for the epilogue (R8 acceptance, David George, 2026-12-18)' | Psalm 110:1–2; Hebrews 6:17–20; Genesis 6:14–22 | 1:00 |
| EPI-S2…S9 | Panorama region beats (throne/Zion → rod → dove/Spirit → priesthood → chains → ark → willing people → kings → consummation) | EPI-N2…N14 | See §9.3 tables | See §9.3 | 7:30 |
| EPI-S10 | Credits over panorama; three-chain motif fades last | EPI-N15 | THE PROMISE · THE OATH · THE ANCHOR | Hebrews 6:17–20 | 1:30 |

---

## 4. Visual asset inventory

### 4.1 Gallery plates mapped to scenes (12 plates, gallery.ts `ATLAS_GALLERY_PLATES`)

Lifecycle states below are quoted from the registry records. Chapter/front-matter illustration records own artwork lifecycle state (gallery.ts header; single source of truth); all ten chapter illustration records and both front-matter records carry `artworkState: "approved"` (FINAL-011 §1, FINAL-012, registry.ts artwork verification note 2026-12-21). Gallery-level `editorialStatus` defaults remain 'draft' for plates whose gallery row was not re-stamped (atlas-plate-01/04/09/10) — flagged in §11, D5.

| # | Plate id / file | Title (gallery.ts) | Edition status | Mapped scenes | Notes for production |
|---|---|---|---|---|---|
| 1 | image1_v2.png (front matter; supplied as Front_Matter_Master_Timeline_Rapture_v2.png) | Revised front-matter master timeline — Rapture edition (v2) | approved/approved (editorial/artwork); correction corr-front-lettering-review closed | PRO-S2, C1-S5/S6, C8-S7 | 17 stages; THE RAPTURE stage 15 before THE SECOND COMING stage 16; original image1.png preserved unaltered alongside — never substitute the original on screen |
| 2 | atlas-plate-01 / image2.png | Atlas plate 01 — The Master Timeline | gallery row draft-stamp; chapter illustration `artworkState: "approved"` (FINAL-012 §1) | C1-S1, C1-S5, C1-S9 | Original artwork; 'Selected milestones, not an exhaustive dated chronology' caption must accompany |
| 3 | atlas-plate-02 / image12_v2.png | Atlas plate 02 — The Promised Seed (corrected edition v2) | approved/approved; corrections corr-chromosome-claims, corr-luke-traditional-reading | C2-S1, C2-S3, C2-S9 | Chromosome panel removed entirely — never restore or re-create it in motion graphics |
| 4 | atlas-plate-03 / image13_v2.png | Atlas plate 03 — The Covenants of God (corrected edition v2) | approved/approved; correction corr-moses-aaron-offices | C3-S1, C3-S4, C3-S9 | Eden unnumbered context beside five principal covenants |
| 5 | atlas-plate-04 / image14.jpg | Atlas plate 04 — The Blood | gallery row draft-stamp; chapter illustration approved (FINAL-011 §1: ram + Gen 22:13 lettering verified); correction corr-ram-not-lamb | C4-S1, C4-S5, C4-S10 | 'Abraham's ram (Genesis 22:13)' — a ram, not a lamb (pinned, tests/atlas-gallery-resources.test.ts:457–463) |
| 6 | atlas-plate-05 / image15_v2.png | Atlas plate 05 — The Priesthood (corrected edition v2) | approved/approved; correction corr-anchor-within-veil | C5-S1, C5-S5, C5-S9 | Banner 'The Anchor Within the Veil'; anchor depicted within the heavenly veil; intake note records chain drawn reaching outward through the veil opening, captioned — recorded for authorial review (§11, D6) |
| 7 | atlas-plate-06 / image16_v3.png | Atlas plate 06 — The Dwelling of God (corrected edition v3) | approved/approved; ACCEPTED AS FINAL EDITION (FINAL-006 §1) — no v4 required; correction corr-temple-fixed-sanctuary | C6-S1, C6-S8 | 1 Kings 8:27 verbatim KJV panel |
| 8 | atlas-plate-07 / image17_v2.png | Atlas plate 07 — Salvation (corrected edition v2) | approved/approved | C7-S1, C7-S4, C7-S8 | Explicit label 'Ark of Salvation is an illustrative analogy, not a formal biblical title for Christ' must stay legible in every use |
| 9 | atlas-plate-08 / image18_v2.png | Atlas plate 08 — The Kingdom of God | approved/approved (FINAL-012 §2–4); correction corr-sovereignty-never-lost; original image18.jpg preserved, superseded | C8-S1, C8-S9 | Panel 2 carries the author-mandated wording verbatim |
| 10 | atlas-plate-09 / image19.jpg | Atlas plate 09 — Paradise Lost to Paradise Restored | gallery row draft-stamp; chapter illustration approved (FINAL-011 §1); correction corr-sun-moon-no-need | C9-S1, C9-S7, C9-S8 | Ten canonical parallels; Rev 21:23 'no need' wording verbatim |
| 11 | atlas-plate-10 / image20.jpg | Atlas plate 10 — Jesus Christ, The Centre | gallery row draft-stamp; chapter illustration approved (FINAL-011 §1); correction corr-perfect-sacrifice-distinction | C10-S1, C10-S6 | Seven themes centred on Christ; perfect-sacrifice distinction lettering |
| 12 | atlas-plate-11 / epilogue-panorama-rod-dove_v1.png | Atlas plate 11 — The Rod of His Strength and the Ark of Salvation | approved/approved (R8 authorial acceptance 2026-12-18); original preserved unaltered | EPI-S1…S10 | Explorer illustration alt text (pinned, tests/atlas-explorers.test.ts:538–539): 'three golden chains lettered THE PROMISE, THE OATH and THE ANCHOR'; three chains 'an illustrative devotional framework drawn from Hebrews 6:17-20' |

### 4.2 Artwork files inventory (sources.ts `artwork[]` — 20 checksummed files) and screen-use disposition

| File | Role | Screen use |
|---|---|---|
| image1.png | Original front-matter proof (preserved unaltered; superseded by image1_v2.png for the Rapture edition) | NOT for screen (pre-Rapture stage count) — archive/credits only |
| image1_v2.png | Corrected edition — Rapture edition v2 | YES (PRO-S2, C1, C8) |
| image2.png | Original master-timeline plate | YES (C1) |
| image12.jpg | Original plate 02 proof (superseded; preserved unchanged) | NO — archive only |
| image12_v2.png | Corrected edition v2 | YES (C2) |
| image13.jpg | Original plate 03 proof (superseded; preserved) | NO — archive only |
| image13_v2.png | Corrected edition v2 | YES (C3) |
| image14.jpg | Revised proof plate 04 (ram lettering verified) | YES (C4) |
| image15.jpg | Original plate 05 proof (superseded; preserved) | NO — anchor placement predates corr-anchor-within-veil; never screen-use |
| image15_v2.png | Corrected edition v2 | YES (C5) |
| image16.jpg | Original plate 06 proof (superseded; preserved) | NO — archive only |
| image16_v2.png | Corrected edition v2 (superseded by v3; preserved) | NO — v3 is final |
| image16_v3.png | Corrected edition v3 — FINAL | YES (C6) |
| image17.jpg | Original plate 07 proof (superseded; preserved) | NO — lacks the explicit analogy label; never screen-use |
| image17_v2.png | Corrected edition v2 | YES (C7) |
| image18.jpg | Original plate 08 (superseded; preserved) | NO — pre-mandated panel wording; never screen-use |
| image18_v2.png | Corrected edition v2 | YES (C8) |
| image19.jpg | Revised proof plate 09 | YES (C9) |
| image20.jpg | Revised proof plate 10 | YES (C10) |
| epilogue-panorama-rod-dove_v1.png | Approved master panorama | YES (EPI) |

Originals are never overwritten; version relationships are explicit text (gallery.ts `versionRelations`). All derivative motion-graphics must be built from the **corrected/current editions only**.

### 4.3 NEW asset requests (none currently exist — requests only, never fabricated as available)

| Req. id | Asset | Used in | Notes / constraints |
|---|---|---|---|
| NEW-01 | Creation/light abstract plate set (4K, original commission or cleared stock) | PRO-S1, C1-S2, C10-S2 | No dating, no scientific-claims imagery; avoid anything implying mechanism (§10 G12) |
| NEW-02 | Eden garden tableau set (illustrative style consistent with approved plates) | C1-S3, C6-S2, C9 diptychs | Style-match to atlas plates; guarded-entrance motif labelled 'teaching parallel' |
| NEW-03 | Clouds/meeting-in-the-air sequence for the Rapture beat | C1-S6, C8-S7 | Must frame stage 15 BEFORE stage 16; no date speculations; reverent, non-sensational |
| NEW-04 | First-Adam/last-Adam split motif | C2-S2 | Typological, captioned |
| NEW-05 | Motion-graphics package: 17-milestone chain, seven-thread convergence, covenant-sign ledger, ten-parallels list | C1-S5, C3-S4, C9-S7, C10-S6 | Built from registry data (timeline.ts, chapters, explorers/covenants.ts) — data-driven, so wording stays locked to source |
| NEW-06 | Anchor-within-the-veil animation (zones per the approved interactive diagram: sea outside, veil boundary, anchor inside) | C5-S5, C7-S5 | Structural containment is a tested invariant (tests/atlas-theology.test.ts:273–286); symbolic-visual caption required |
| NEW-07 | Moriah ram scene (illustrative) | C4-S5 | RAM ONLY — corr-ram-not-lamb; art-direction lock; any vendor brief must quote the safeguard verbatim |
| NEW-08 | Tabernacle/Temple/Pentecost/New-Jerusalem sequence set | C6 | 1 Kings 8:27 verbatim KJV wherever quoted on screen |
| NEW-09 | Epilogue panorama motion build (2.5D parallax from epilogue-panorama-rod-dove_v1.png) | EPI-S1…S10 | Derived from the approved master ONLY; no re-composition of doctrine-bearing elements (chains lettered THE PROMISE, THE OATH and THE ANCHOR; dove; ark; kings) without authorial sign-off |
| NEW-10 | Title/credits sequence + KJV typography kit (on-screen Scripture style) | All | KJV spelling preserved exactly in every card ('stedfast', 'Melchisedec', 'Beth-lehem'); 'KJV' identity marker on Scripture cards |
| NEW-11 | Narration-recorded Scripture readings (voice, KJV) | All | Readings must match the registered references; no paraphrase translations |
| NEW-12 | Restrained cross/resurrection/return imagery set | C4-S8, C8-S8, C10-S4/S5 | Non-graphic; judgment announced not choreographed |

Every NEW item requires: (a) authorial approval of concept and wording; (b) budget/commission authorisation; (c) safeguard review against §10 before vendor brief issue. Nothing above is claimed as cleared, commissioned or available today.

---

## 5. Music and sound-design plan

**Licensing principle:** no specific track, library, hymn recording or piece of production music is claimed as cleared or licensed. Categories below define what will be sought; **every category requires clearance before use** (§11, D8).

### 5.1 Mood and instrumentation per chapter

| Chapter | Mood | Instrumentation proposal | Sound design notes |
|---|---|---|---|
| Prologue | Awe, eternal calm before creation | Low strings, sustained pads, solo cello entry | Near-silence opening; single low tone blooming |
| 1 Master Timeline | Grand, orienting, patient | Full orchestra, timpani pulse for the milestone chain | Chain graphic gets a soft percussive tick per milestone (no clock/date connotations) |
| 2 Promised Seed | Intimate, providential, wonder | Chamber strings, harp, ney/flute textures | Nativity beat: music thins to a single voice/pad; no biological imagery sounds |
| 3 Covenants | Covenantal weight, promise | Brass chorales, shofar-adjacent texture (category: world/sacred instruments — clearance required) | Rainbow beat: warm major lift; Sinai: low brass gravity |
| 4 The Blood | Solemn, restrained grief → triumph | Minor strings, deep drums; major-key turn at 'once for all' | Non-graphic; no visceral foley — restraint is a theological choice |
| 5 Priesthood | Sacred, orderly, then serene | Choir pads (wordless), organ texture (category: sacred/choral — clearance required) | Anchor hero scene: music suspends; only a low pedal and the chain/veil motif |
| 6 Dwelling | Warmth, nearness, home | Woodwinds, warm strings, subtle choir | Pentecost: wind design (category: nature SFX — clearance required); never overwhelming |
| 7 Salvation | Storm → refuge → anchored hope | Turbulent low strings → hymn-like calm (category: hymn arrangement — clearance required) | Storm foley kept honest: the storm does NOT stop at the anchor beat (safeguard G7 audible in the mix) |
| 8 Kingdom | Regal, expectant | Brass, taiko-classical hybrid (category: production music — clearance required) | Rapture beat: sudden lift and air; Return beat: full tutti, then hush for the millennium-disagreement caption (music must not resolve what the text leaves open) |
| 9 Paradise Restored | Luminous, consummated joy | High strings, choir, bell textures | River/tree-of-life motifs reuse Ch. 1 creation themes inverted — musical 'canonical parallel' |
| 10 The Centre | Convergence, worship | Full orchestra + choir; thesis theme stated complete | Thesis theme first hinted in Prologue, fully stated at C10-N5 |
| Epilogue (Rod & Ark) | Majesty, synthesis, doxology | Orchestra, choir, dove motif (solo violin) | Three-chain motif: three-note figure (promise/oath/anchor) under the panorama; ends with Revelation 5 doxology texture |

### 5.2 Licensing categories (clearance required for each)

1. **Original commissioned score** — composer engagement; work-made-for-hire or full assignment; clearance via commissioning agreement. (Preferred: avoids third-party sync constraints.)
2. **Production music library sync** — blanket or per-cue sync + master licences covering documentary, chapter videos, short-form, podcast beds and ministry/institutional distribution tiers; territory and term verified per licence — clearance required.
3. **Public-domain hymn/melody arrangements** — the underlying composition may be public domain, but any specific arrangement or recording is not; arrangement/record rights — clearance required.
4. **Sacred/choral recordings** — performer, venue and label rights — clearance required.
5. **Sound-effects and foley libraries** — licence scope must cover all distribution tiers — clearance required.
6. **Voice talent** — narration and KJV Scripture readings: performer agreements, residuals, and usage rights across all formats — clearance required. (KJV text itself: public domain in most territories; verify any territory-specific claims before international distribution — see §11, D9.)
7. **On-screen music quotations** — none planned; if any lyric appears on screen, publishing clearance required.

**Rule:** the edit may use temporary reference tracks internally, but no cut leaves the edit suite with uncleared audio; final mixes require a clearance log signed off before distribution (§11, D8).

---

## 6. Individual chapter video adaptations (10 × 8–15 min teaching videos)

Same structure, same sources, same safeguards — re-cut as standalone teaching videos. Each video: cold-open plate reveal (0:15) → narration blocks from §2 (reused verbatim; connectives re-approved for standalone use) → one explorer deep-dive segment (on-screen entries quoted from the explorer module) → discussion questions on screen (from the chapter's `discussionQuestions`) → application card (from `practicalApplications`) → next-chapter end card.

| Video | Chapter (source) | Explorer deep-dive segment (entries) | Plate(s) | Est. runtime |
|---|---|---|---|---|
| V01 | ev-atlas-01-master-timeline | — (timeline walk: tl-01…tl-19, 19 movements) | image2.png + image1_v2.png | 12–15′ |
| V02 | ev-atlas-02-promised-seed | genealogies: redemptive-milestones (11), genealogy-distinct-emphases, genealogy-first-last-adam | image12_v2.png | 12–15′ |
| V03 | ev-atlas-03-covenants-of-god | explorers/covenants.ts: noahic, abrahamic, mosaic, davidic, new, new-covenant-four-provisions | image13_v2.png | 12–14′ |
| V04 | ev-atlas-04-the-blood | explorers/blood.ts: blood-life-in-the-blood → blood-atonement-semantics (8 entries) + seven-provisions-of-christs-blood | image14.jpg | 13–15′ |
| V05 | ev-atlas-05-priesthood | explorers/priesthood.ts: priesthood-melchizedek → priesthood-royal-priesthood (7 entries incl. two-oaths, within-the-veil) | image15_v2.png | 12–14′ |
| V06 | ev-atlas-06-dwelling-of-god | explorers/dwelling.ts: dwelling-omnipresence-vs-manifestation → dwelling-city-without-temple (7 entries) | image16_v3.png | 11–13′ |
| V07 | ev-atlas-07-salvation | explorers/salvation.ts: salvation-human-condition → salvation-darkness-to-inheritance (6 entries) + threefold-salvation-framework + comparison table | image17_v2.png | 12–14′ |
| V08 | ev-atlas-08-kingdom-of-god | explorers/kingdom.ts: kingdom-sovereignty-and-stewardship → kingdom-living (6 entries); tl-17/tl-18 walk | image18_v2.png + image1_v2.png | 13–15′ |
| V09 | ev-atlas-09-paradise-restored | explorers/paradise.ts: paradise-creation-and-new-creation → paradise-presence-restored (5 entries) + ten canonical parallels | image19.jpg | 10–12′ |
| V10 | ev-atlas-10-jesus-christ-the-centre | Convergence: seven-thread recap from chapters 02–08 (registry cross-references only) | image20.jpg | 10–12′ |
| V11 (epilogue video) | rod-of-his-strength explorer (separately registered) | All 13 rod entries + salvation-anchor-of-hope/salvation-greater-refuge (see §9) | epilogue-panorama-rod-dove_v1.png | 13–15′ |

Adaptation rules: chapter `discussionQuestions` and `practicalApplications` appear verbatim as end cards; deep-dive entries are quoted, not paraphrased; every safeguard caption travels with its scene in the standalone cut exactly as in the feature.

---

## 7. Short-form educational video concepts (vertical, ≤60 s)

Each concept is tied to exactly one existing explorer entry or timeline movement; the hook line is quoted from that entry (or is a marked connective). All vertical (9:16), KJV on-screen text with 'KJV' marker, safeguard caption retained even at 60 seconds — a safeguard that cannot fit is a concept that must be re-scoped, never truncated away.

| # | Concept (working title) | Source entry | Hook (from source unless marked) | Format beat |
|---|---|---|---|---|
| SF-01 | 'A Ram, Not a Lamb' | explorers/blood.ts blood-abrahams-ram | 'The substitute God provided for Isaac was a ram — not a lamb.' | Plate 04 crop → Gen 22:13 KJV card → safeguard card |
| SF-02 | 'The Anchor Is Inside the Veil' | explorers/priesthood.ts priesthood-within-the-veil | 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil' | NEW-06 animation, 20 s loop → Hebrews 6:19–20 card |
| SF-03 | 'Two Oaths, One Hope' | explorers/priesthood.ts priesthood-two-oaths | 'By myself have I sworn' (Genesis 22:16–18) | Diptych motion type → distinction card |
| SF-04 | 'No Invented Signs' | explorers/covenants.ts mosaic + new (sign fields) | 'no sign is invented here' | Ledger animation: rainbow ✓, circumcision ✓, others 'None identified' |
| SF-05 | 'Caught Up — Before the Return' | timeline.ts tl-17-rapture | 'the dead in Christ rise first… caught up together with them in the clouds to meet the Lord in the air' | image1_v2 stage 15 crop → stage 16 tease → framework caption |
| SF-06 | 'Synthesis, Not Definition' | explorers/rod-of-his-strength.ts rod-rod-spirit-synthesis | 'It is NOT an explicit definition in Psalm 110, and is presented as interpretation, never as the psalm's plain wording.' | Panorama dove crop → label card |
| SF-07 | 'Analogy, Not Title' | explorers/salvation.ts salvation-greater-refuge | 'Calling Christ the "Ark of Salvation" is an illustrative analogy, not a formal biblical title.' | Plate 07 label zoom → 1 Peter 3:18–22 card |
| SF-08 | 'Sovereignty Was Never Lost' | explorers/kingdom.ts kingdom-sovereignty-and-stewardship | 'The LORD hath prepared his throne in the heavens; and his kingdom ruleth over all' | Plate 08 panel-2 verbatim card |
| SF-09 | 'The City That Needs No Sun' | explorers/paradise.ts paradise-light-and-life | 'had no need of the sun, neither of the moon, to shine in it' | Light sequence (NEW-01) → needlessness caption (G18) |
| SF-10 | 'Ye Thought Evil… God Meant It Unto Good' | timeline.ts tl-07-israel-patriarchs | 'ye thought evil against me; but God meant it unto good' (Genesis 50:20) | Joseph vignette (NEW-02 family) → providence card |
| SF-11 | 'Temples of the Holy Ghost — Not Divine by Nature' | timeline.ts tl-16-pentecost-church | 'this does not make believers divine by nature' | Pentecost motif → safeguard card |
| SF-12 | 'A Willing People — Never Conscripts' | explorers/rod-of-his-strength.ts rod-willing-people | 'Thy people shall be willing in the day of thy power, in the beauties of holiness' (Psalm 110:3) | Panorama kings region → 'weapons… not carnal' card (2 Cor 10:3–4) |
| SF-13 | 'Finished — Yet He Intercedes' | explorers/priesthood.ts priesthood-finished-continuing | 'His sacrifice is not repeated, yet He ever lives to intercede.' | Standing/sitting contrast cut → Hebrews 7:25 card |
| SF-14 | 'From Eden's River to the River of Life' | explorers/paradise.ts paradise-creation-and-new-creation | 'Redemption culminates… in God's promised renewal' (timeline tl-19 wording) | River diptych wipe → Revelation 22:1–2 card |
| SF-15 | 'The Flour Exception' | chapters/the-blood.ts § 'The annual covering' | 'Not every offering involved blood; Leviticus 5:11-13 provides a flour exception.' | Text-led motion type → precision-in-reading card |
| SF-16 | 'Christ Our Passover' | explorers/blood.ts blood-passover-and-covenant | 'Christ our passover is sacrificed for us' (1 Corinthians 5:7) | Doorpost motif (NEW-12 family) → Exodus 12 card |
| SF-17 | 'Brook in the Way' [DRAFT CONNECTIVE hook — requires authorial approval] | explorers/rod-of-his-strength.ts rod-nations-and-kings | 'He shall drink of the brook in the way: therefore shall he lift up the head' (Psalm 110:7) | Humiliation→exaltation motion type; 'illustrative picture… not a lexical definition' caption required |
| SF-18 | 'Delivered — Not Lost' | explorers/rod-of-his-strength.ts rod-consummation | 'the kingdom is delivered up, not lost (the atlas's interpretive gloss on 1 Corinthians 15:24, 28)' | 1 Cor 15:24–28 card sequence → Revelation 21:3–5 close |

Distribution of short-form content is subject to the publication HOLD (§11, D10).

---

## 8. Podcast and audio teaching adaptations (episode map)

Audio-first re-uses of the same approved content: narration blocks (§2) recorded with KJV Scripture readings; no visuals required, so safeguard captions become spoken clauses (never dropped). Companion reading: teaching-workbook-revised-v1 (MANIFEST.json) for listener follow-along.

| Ep. | Title | Sources | Est. | Notes |
|---|---|---|---|---|
| P-00 | Prologue — The Eternal Purpose | chapters/master-timeline.ts § 'Before creation'; timeline.ts tl-01 | 8–10′ | Series thesis: 'From creation to eternity, Jesus Christ is the centre' (chapters/jesus-christ-the-centre.ts § 'One eternal message') |
| P-01 | The Master Timeline | Ch. 1 narration blocks C1-N1…N9 + timeline walk (tl-01…tl-19) | 18–22′ | Milestone chain read aloud in order, Rapture before Return |
| P-02 | The Promised Seed | C2 blocks + genealogies/teaching.ts (both genealogies) | 18–22′ | Luke-traditional safeguard spoken verbatim |
| P-03 | The Covenants of God | C3 blocks + explorers/covenants.ts sign/mediator fields | 18–22′ | Covenant-sign ledger read row by row |
| P-04 | The Blood | C4 blocks + explorers/blood.ts (8 entries) | 20–24′ | Ram-not-lamb safeguard spoken verbatim |
| P-05 | The Priesthood | C5 blocks + explorers/priesthood.ts (7 entries) | 18–22′ | Anchor-within-veil description spoken in full |
| P-06 | The Dwelling of God | C6 blocks + explorers/dwelling.ts (7 entries) | 16–20′ | — |
| P-07 | Salvation | C7 blocks + explorers/salvation.ts (6 entries + framework + table) | 20–24′ | Comparison table read as dialogue between two voices (proposed) |
| P-08 | The Kingdom of God | C8 blocks + explorers/kingdom.ts (6 entries) + tl-17/tl-18 | 20–24′ | Millennium-disagreement wording spoken in full |
| P-09 | Paradise Lost to Paradise Restored | C9 blocks + explorers/paradise.ts (5 entries) + ten parallels | 16–20′ | Ten parallels read as a litany |
| P-10 | Jesus Christ — The Centre | C10 blocks | 16–20′ | Thesis restated; three movements (came/lives/shall appear) |
| P-11 | Epilogue — The Rod of His Strength and the Ark of Salvation | §9 sequence (13 rod entries + salvation anchor/refuge) | 22–26′ | Qualifications read aloud in full before the closing doxology reading (Revelation 5:12–13) |
| P-12+ | Shorts feed | §7 concepts re-cut as audio minutes | ≤2′ each | One entry per episode; hook line quoted |

Audio music: same categories as §5, beds only; clearance required. Distribution subject to the publication HOLD (§11, D10).

---

## 9. The Rod of His Strength and the Ark of Salvation — the culminating sequence

Source: explorers/rod-of-his-strength.ts (EV-ATLAS-04A; separately registered epilogue explorer; `editorialStatus: "draft"`, `scriptureVerification: "unverified"` — statuses travel with every use) and explorers/salvation.ts (Ark of Salvation analogy). The sequence follows the explorer's own architecture: christFocus → 'Redemption in three movements' → 'From Zion to the nations' (9-step progression) → the 13 entries in registry order → reflection/application → the seven qualifications → the approved master panorama.

### 9.1 Sequence narration (13 entries + framing)

**EPI-N1** `[APPROVED — quoted verbatim]` (christFocus)
"Jesus Christ is the centre: enthroned at the right hand of the Father, priest for ever after the order of Melchizedek, reigning until every enemy is subdued and death itself is destroyed."
— explorers/rod-of-his-strength.ts christFocus.

**EPI-N2** `[APPROVED — quoted verbatim]` (entry 1/13 — rod-enthroned)
"'The LORD said unto my Lord, Sit thou at my right hand, until I make thine enemies thy footstool' (Psalm 110:1). Peter applies this to the risen Christ: God hath made that same Jesus both Lord and Christ, exalted by the right hand of God (Acts 2:33-36). He is set down at the right hand of the throne of the Majesty (Hebrews 12:2; 8:1), far above all principality and power, with all things under His feet as head over all things to the Church (Ephesians 1:20-23)."
— rod-enthroned. Scriptures (KJV): Psalm 110:1; Acts 2:33–36; Ephesians 1:20–23; Hebrews 12:2; Hebrews 8:1.

**EPI-N3** `[APPROVED — quoted verbatim]` (entry 2/13 — rod-heavenly-zion)
"Psalm 110:2 sends the rod of God's strength forth 'out of Zion'. Hebrews 12:22-24 identifies the assembly's destination as 'mount Sion, and unto the city of the living God, the heavenly Jerusalem' — where Jesus the mediator of the new covenant reigns. Reading Psalm 110's Zion as the heavenly Zion from which Christ reigns is a theological synthesis of the two passages: Psalm 110 itself names Zion without defining which; the connection is interpretive, and is labelled as such."
— rod-heavenly-zion (classification: theological-interpretation; on-screen label 'labelled theological synthesis' required — tests/atlas-theology.test.ts:423). Scriptures: Psalm 110:2; Hebrews 12:22–24; Psalm 2:6 (KJV).

**EPI-N4** `[APPROVED — quoted verbatim]` (entry 3/13 — rod-the-rod)
"'The LORD shall send the rod of thy strength out of Zion: rule thou in the midst of thine enemies' (Psalm 110:2). The rod is the emblem of His royal authority exercised among enemies; Revelation 19:15 speaks of Him ruling the nations with a rod of iron. Psalm 110 does not explicitly define the rod, and the atlas does not present any definition as the psalm's own words."
— rod-the-rod. Scriptures: Psalm 110:2; Revelation 19:15; Psalm 2:9; Matthew 28:18 (KJV).

**EPI-N5** `[APPROVED — quoted verbatim]` **(pinned synthesis safeguard — never reword)** (entry 4/13 — rod-rod-spirit-synthesis)
"This atlas teaches that the rod of Christ's strength is executed in the present age through the ministry of the Holy Spirit, whom the exalted Christ poured out (Acts 2:33): Christ casts out demons by the Spirit of God, and thereby the kingdom arrives (Matthew 12:28); the Spirit convicts, teaches and glorifies Christ, receiving what is Christ's and declaring it (John 16:7-15). That identification — the rod with the Holy Spirit's execution of Christ's authority — is a theological synthesis drawn from these passages. It is NOT an explicit definition in Psalm 110, and is presented as interpretation, never as the psalm's plain wording."
— rod-rod-spirit-synthesis; qualification 1 verbatim: "The identification of the rod with the Holy Spirit's execution of Christ's authority is a theological synthesis of Acts 2:33, Matthew 12:28 and John 16:7-15 — NOT an explicit definition in Psalm 110, and labelled as interpretation wherever it appears." (tests/atlas-theology.test.ts:410–411). §10, G21.

**EPI-N6** `[APPROVED — quoted verbatim]` (entry 5/13 — rod-priesthood)
"'The LORD hath sworn, and will not repent, Thou art a priest for ever after the order of Melchizedek' (Psalm 110:4). The throne of verse 1 and the priesthood of verse 4 are united in one Person: He is able to save them to the uttermost that come unto God by him, seeing he ever liveth to make intercession (Hebrews 7:25). His sacrifice is completed; His priestly intercession continues — the continuing intercession is not another sacrifice."
— rod-priesthood. Scriptures: Psalm 110:4; Hebrews 7:20–28; Hebrews 7:25; Hebrews 9:24 (KJV).

**EPI-N7** `[APPROVED — quoted verbatim]` **(divine-Person safeguard — never reword)** (entry 6/13 — rod-spirit-promise)
"The Father's promise — 'I will pour out my spirit upon all flesh' (Joel 2:28) — was fulfilled at Pentecost: 'this Jesus hath God raised up… and having received of the Father the promise of the Holy Ghost, he hath shed forth this, which ye now see and hear' (Acts 2:32-33). The Spirit is a divine Person who can be lied to and grieved (Acts 5:3-4; Ephesians 4:30) — never presented in this atlas as an impersonal force."
— rod-spirit-promise; qualification 2: "The Holy Spirit is presented as a divine Person — He teaches, testifies, can be lied to and grieved (John 16:13; Acts 5:3-4; Ephesians 4:30) — never as an impersonal force." §10, G22. Visual: the dove motif from the approved panorama only — no abstract 'force/energy' imagery.

**EPI-N8** `[APPROVED — quoted verbatim]` (entry 7/13 — rod-spirit-application)
"The Spirit of truth guides into all truth, receives of Christ's and shews it, and glorifies Christ (John 16:13-14). What the cross accomplished once for all is administered now: the Spirit convicts of sin, righteousness and judgment (John 16:8), regenerates (John 3:5-8), and writes the law of the New Covenant on hearts (Hebrews 8:10; Jeremiah 31:33). Redemption accomplished is past and finished; redemption administered is the Spirit's present ministry of the finished work."
— rod-spirit-application (theological-interpretation label on screen). Scriptures: John 16:7–15; John 3:5–8; Hebrews 8:10; Jeremiah 31:33; Titus 3:5–6 (KJV).

**EPI-N9** `[APPROVED — quoted verbatim]` **(suffering safeguard — never reword)** (entry 8/13 — rod-liberation)
"God delivers believers from the power of darkness and translates them into the kingdom of His dear Son, in whom we have redemption through His blood, the forgiveness of sins (Colossians 1:13-14). Christ binds the strong man and spoils his goods (Matthew 12:28-29). This liberation from sin's dominion is present and real; it is not a claim that earthly suffering has ceased — the believer may still encounter storms, grief and suffering while anchored in hope."
— rod-liberation; qualification 4: "Nothing here implies that earthly suffering has already ceased: liberation from sin's dominion coexists with storms, grief and suffering in the present age." §10, G7. Sound design keeps the storm audible under this beat (§5.1).

**EPI-N10** `[APPROVED — quoted verbatim]` **(Ark-of-Salvation safeguard — never reword)** (entry 9/13 — rod-refuge-ark; THE ARK OF SALVATION beat)
"We have fled for refuge to lay hold upon the hope set before us (Hebrews 6:18). The atlas illustrates this refuge through Noah's ark: one appointed refuge, God's warning before judgment, preservation inside. 'Ark of Salvation' remains an illustrative analogy, not a formal biblical title for Christ (manuscript chapter 07). The anchor of that hope enters within the heavenly veil, where Jesus the Forerunner has entered (Hebrews 6:19-20) — depicted in the diagram above with the anchor inside the veil."
— rod-refuge-ark; reinforced by explorers/salvation.ts salvation-greater-refuge ("Calling Christ the 'Ark of Salvation' is an illustrative analogy, not a formal biblical title. The Ark preserved mortal life; Christ gives eternal life. The analogy does not promise immunity from earthly suffering.") and qualification 6: "'Ark of Salvation' is an illustrative analogy, not a formal biblical title for Christ." §10, G3. Visual: panorama ark region — liberated humanity climbing into the ark from a stormy sea (approved alt text, explorers/rod-of-his-strength.ts illustration).

**EPI-N11** `[APPROVED — quoted verbatim]` **(coercion safeguard — never reword)** (entry 10/13 — rod-willing-people)
"'Thy people shall be willing in the day of thy power, in the beauties of holiness' (Psalm 110:3). The rod's rule produces willing hearts, not conscripts: Christ gave Himself for us, that He might redeem us from all iniquity, and purify unto Himself a peculiar people, zealous of good works (Titus 2:14); the Spirit's present ministry applies that finished work, so believers offer up spiritual sacrifices acceptable to God by Jesus Christ (1 Peter 2:5). Participation in Christ's mission is by witness, service and the gospel — 'the weapons of our warfare are not carnal' (2 Corinthians 10:3-4). The atlas never teaches that Christians are commissioned to conquer nations through coercion."
— rod-willing-people; qualification 5: "Christians are not commissioned to conquer nations through coercion: the people are made willing (Psalm 110:3) and the weapons of the warfare are not carnal (2 Corinthians 10:3-4)." §10, G23. Visual: no militarised imagery; witness/service motifs only.

**EPI-N12** `[APPROVED — quoted verbatim]` (entry 11/13 — rod-nations-and-kings)
"The kings of the earth set themselves against the LORD and His Anointed; He that sitteth in the heavens laughs, yet has He set His King upon His holy hill of Zion, and the Son is given the nations for an inheritance (Psalm 2:2-8). 'The Lord at thy right hand shall strike through kings in the day of his wrath. He shall judge among the heathen' (Psalm 110:5-6). The psalm completes its portrait of the King: 'He shall drink of the brook in the way: therefore shall he lift up the head' (Psalm 110:7) — refreshment in the way of humiliation before the exaltation, read by the atlas as an illustrative picture of the humbled-then-crowned Messiah, not a lexical definition. Jesus Christ is 'the prince of the kings of the earth' (Revelation 1:5); every throne exists under His sovereign authority, whether acknowledged or not."
— rod-nations-and-kings (Psalm 110:5–7 exposition completed and KJV syntax restored at authorial review EV-ATLAS-FINAL-002 §1 TR-14; pinned strings at tests/atlas-theology.test.ts:581–583). Visual: panorama 'earthly kings submitting below' region (approved alt text).

**EPI-N13** `[APPROVED — quoted verbatim]` **(already/not-yet safeguard — never reword)** (entry 12/13 — rod-progressive-subjection)
"The reign continues 'until I make thine enemies thy footstool' (Psalm 110:1): 'for he must reign, till he hath put all enemies under his feet' (1 Corinthians 15:25). The subjection is progressive and certain — the kingdom arrives with power in Christ's ministry (Matthew 12:28), advances as the gospel is witnessed (Acts 1:8), and will be manifest when every rule and authority is put down. Present kingdom realities are distinguished from the future consummation; the atlas does not collapse the 'already' into the 'not yet'."
— rod-progressive-subjection; qualification 3: "Christ's present reign (Psalm 110:1-2; 1 Corinthians 15:25) is distinguished from its future consummation (1 Corinthians 15:24-28); the 'already' is never collapsed into the 'not yet'." §10, G24.

**EPI-N14** `[APPROVED — quoted verbatim]` **(delivered-up gloss — never reword)** (entry 13/13 — rod-consummation)
"'The last enemy that shall be destroyed is death' (1 Corinthians 15:26). When all things are subdued, the Son Himself becomes subject to the Father, 'that God may be all in all' (1 Corinthians 15:28). Death and hell are cast into the lake of fire (Revelation 20:14); God dwells with men, wipes away all tears, and makes all things new (Revelation 21:3-5). Christ shall appear the second time without sin unto salvation (Hebrews 9:28) — the kingdom is delivered up, not lost (the atlas's interpretive gloss on 1 Corinthians 15:24, 28) — and the Redeemer is worshipped for ever (Revelation 5:12-13)."
— rod-consummation; pinned at tests/atlas-theology.test.ts:562.

**EPI-N15** `[APPROVED — quoted verbatim]` (three movements + panorama caption close)
"Past — redemption accomplished (the cross, Hebrews 9:26). Present — redemption administered (intercession and the Spirit, Hebrews 7:25; John 16:14). Future — redemption consummated (the appearing, Hebrews 9:28)." … "Approved master panorama for the epilogue (R8 acceptance, David George, 2026-12-18). The three chains are an illustrative devotional framework drawn from Hebrews 6:17-20 — the promise and oath are the two immutable things, and hope is the anchor of the soul."
— rod-of-his-strength progression 'Redemption in three movements' + illustration caption (alt text pinned: 'three golden chains lettered THE PROMISE, THE OATH and THE ANCHOR', tests/atlas-explorers.test.ts:538–539).

**EPI-N16** `[DRAFT CONNECTIVE — requires authorial approval]`
"From creation to eternity — the rod sent forth, the ark open, the anchor within the veil. The Redeemer is worshipped for ever."

### 9.2 Spoken qualifications (audio/podcast P-11; on-screen card stack in video cut)

All seven qualifications (explorers/rod-of-his-strength.ts `qualifications[]`) are read/shown in full before the closing doxology — they are not optional credits text:

1. "The identification of the rod with the Holy Spirit's execution of Christ's authority is a theological synthesis of Acts 2:33, Matthew 12:28 and John 16:7-15 — NOT an explicit definition in Psalm 110, and labelled as interpretation wherever it appears."
2. "The Holy Spirit is presented as a divine Person — He teaches, testifies, can be lied to and grieved (John 16:13; Acts 5:3-4; Ephesians 4:30) — never as an impersonal force."
3. "Christ's present reign (Psalm 110:1-2; 1 Corinthians 15:25) is distinguished from its future consummation (1 Corinthians 15:24-28); the 'already' is never collapsed into the 'not yet'."
4. "Nothing here implies that earthly suffering has already ceased: liberation from sin's dominion coexists with storms, grief and suffering in the present age."
5. "Christians are not commissioned to conquer nations through coercion: the people are made willing (Psalm 110:3) and the weapons of the warfare are not carnal (2 Corinthians 10:3-4)."
6. "'Ark of Salvation' is an illustrative analogy, not a formal biblical title for Christ."
7. "Psalm 110's Zion is read as heavenly Zion in connection with Hebrews 12:22-24 — a labelled theological synthesis, not the psalm's explicit definition."

Provenance line that must appear in end credits for this sequence (verbatim): "Newly developed for the EV-ATLAS-04A epilogue from the cited Scriptures (KJV), synthesising master manuscript chapters 04, 05, 07, 08 and 10 (sha256 aa2a5eda30489a46…). Not manuscript text. Draft; unverified."

### 9.3 Epilogue storyboard detail

| Scene | Panorama region / visual | Narration ref | On-screen text | Scripture (KJV) | Est. |
|---|---|---|---|---|---|
| EPI-S1 | Full panorama slow reveal: Christ enthroned in Heavenly Zion holding the rod of royal authority, the majestic white dove before Him | EPI-N1 | THE ROD OF HIS STRENGTH AND THE ARK OF SALVATION · 'the grand concluding theological synthesis' · Draft · scripture unverified (status caption required, cf. tests/atlas-theology.test.ts:469) | Psalm 110:1–7 | 1:00 |
| EPI-S2 | Throne region: right hand, footstool motif | EPI-N2 | 'Sit thou at my right hand, until I make thine enemies thy footstool' | Psalm 110:1; Acts 2:33–36; Ephesians 1:20–23; Hebrews 12:2; 8:1 | 0:50 |
| EPI-S3 | Zion region: heavenly Jerusalem glow | EPI-N3 | 'mount Sion, and unto the city of the living God, the heavenly Jerusalem' · label: 'labelled theological synthesis' | Psalm 110:2; Hebrews 12:22–24; Psalm 2:6 | 0:50 |
| EPI-S4 | Rod region: rod of royal authority (no weapon imagery) | EPI-N4 | 'The LORD shall send the rod of thy strength out of Zion: rule thou in the midst of thine enemies' · 'Psalm 110 does not explicitly define the rod' | Psalm 110:2; Revelation 19:15; Psalm 2:9; Matthew 28:18 | 0:50 |
| EPI-S5 | Dove region: the majestic white dove; Pentecost light | EPI-N5, EPI-N7 | 'NOT an explicit definition in Psalm 110' (synthesis label required) · 'a divine Person… never as an impersonal force' | Acts 2:33; Matthew 12:28; John 16:7–15; Joel 2:28; Acts 5:3–4; Ephesians 4:30 | 1:30 |
| EPI-S6 | Priesthood overlay: throne + priest united in one Person (plate 05 motif cameo) | EPI-N6, EPI-N8 | 'Thou art a priest for ever after the order of Melchizedek' · 'the continuing intercession is not another sacrifice' | Psalm 110:4; Hebrews 7:25; John 16:13–14; Hebrews 8:10; Jeremiah 31:33 | 1:20 |
| EPI-S7 | Sea region: liberated humanity climbing into the ark from a stormy sea; the consequences of sin within the sea | EPI-N9, EPI-N10 | "'Ark of Salvation' remains an illustrative analogy, not a formal biblical title for Christ" · storm persists (sound design G7) | Colossians 1:13–14; Matthew 12:28–29; Hebrews 6:18–20; Genesis 7:16; 1 Peter 3:20 | 1:30 |
| EPI-S8 | Chains region: three golden chains lettered THE PROMISE, THE OATH and THE ANCHOR reaching from a heavenly anchor to the Ark of Salvation — anchor end WITHIN the veil (containment rule) | EPI-N10 (anchor clause), EPI-N15 | THE PROMISE · THE OATH · THE ANCHOR · 'an illustrative devotional framework drawn from Hebrews 6:17-20' | Hebrews 6:17–20 | 1:00 |
| EPI-S9 | Kings region: earthly kings submitting below; willing-people motif (no conscription/militarised imagery) | EPI-N11, EPI-N12, EPI-N13 | 'Thy people shall be willing in the day of thy power' · 'the weapons of our warfare are not carnal' · 'He shall drink of the brook in the way: therefore shall he lift up the head' — 'an illustrative picture… not a lexical definition' | Psalm 110:3, 5–7; Psalm 2:2–8; Titus 2:14; 2 Corinthians 10:3–4; Revelation 1:5; 1 Corinthians 15:25 | 1:50 |
| EPI-S10 | Consummation: panorama widens to new-creation light; credits begin | EPI-N14, EPI-N15, EPI-N16 | 'The last enemy that shall be destroyed is death' · 'the kingdom is delivered up, not lost' · qualifications card stack (§9.2) · provenance line (§9.2) | 1 Corinthians 15:24–28; Revelation 20:14; Revelation 21:3–5; Hebrews 9:28; Revelation 5:12–13 | 1:30 |

Reflection questions (explorer `reflection[]`) are proposed as post-credits cards for the chapter-video cut (V11) and as P-11 close: "How does Psalm 110 hold throne and priesthood together in one Person?"; "What is the difference between redemption accomplished, administered and consummated?"; "How does the Spirit's present ministry show that Christ's reign is already real, though not yet consummated?"; "Why must 'willing in the day of thy power' never be read as a commission to coerce?" The application paragraph (explorer `application[]`) is the P-11 listener exercise.

---

## 10. Pinned safeguard register (binding wording — preserve verbatim)

These are the guard assertions pinned by tests/biblical-atlas/ (grep of `toMatch`/`toContain` safeguards) and their source records. Every script, caption, storyboard, vendor brief and edit in this production must preserve them verbatim; none may be diluted, paraphrased or trimmed for time.

| # | Safeguard (pinned wording) | Source of truth | Test pin |
|---|---|---|---|
| G1 | **'a ram — not a lamb'** — "The substitute God provided for Isaac was a ram — not a lamb. … Illustrations and teaching text must not substitute a lamb for the ram of Genesis 22:13." | explorers/blood.ts blood-abrahams-ram; chapters/the-blood.ts § 'From Abel to Abraham'; corrections.ts corr-ram-not-lamb; gallery.ts atlas-plate-04 | atlas-theology.test.ts:198–200; atlas-gallery-resources.test.ts:457–463 |
| G2 | **Anchor WITHIN the veil** — "The anchor of the soul belongs within the heavenly veil … not in the sea of human distress"; 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil' (Hebrews 6:19); structural containment (`anchor` inside the veil zone, never outside) | explorers/priesthood.ts priesthood-within-the-veil; explorers/salvation.ts salvation-anchor-of-hope; chapters/priesthood.ts § 'Within the veil'; corrections.ts corr-anchor-within-veil; gallery.ts atlas-plate-05 | atlas-theology.test.ts:273–286, 540–543 |
| G3 | **'Ark of Salvation' is an illustrative analogy, not a formal biblical title for Christ**; the analogy "does not promise immunity from earthly suffering" | explorers/salvation.ts salvation-greater-refuge + qualifications; rod-refuge-ark; gallery.ts atlas-plate-07 label | atlas-theology.test.ts:314, 330; 422 |
| G4 | **No invented covenant signs** — rainbow (Noahic, Genesis 9:12–13), circumcision (Abrahamic, Genesis 17:11–13); Mosaic/Davidic/New: "None identified/formally designated … no sign is invented here"; Eden "does not formally designate an Edenic covenant", "no disputed covenant classification" | explorers/covenants.ts sign fields; corrections register context | atlas-theology.test.ts:94–98, 115–116 |
| G5 | **Rapture before the return** — tl-17-rapture (sequence 17) "placed before the revelation of Christ in glory to reign (author's prophetic framework: front-matter master timeline v2, stage 15)"; "the catching away before the return in glory"; image1_v2: THE RAPTURE stage 15 before THE SECOND COMING stage 16 | timeline.ts tl-17-rapture + header; chapters/master-timeline.ts § 'The unfolding history'; gallery.ts image1_v2 | atlas-gallery-resources.test.ts:117; atlas-import.test.ts:123 |
| G6 | **Finished sacrifice / continuing intercession** — "His sacrifice is not repeated, yet He ever lives to intercede"; "the continuing intercession is not another sacrifice" | explorers/priesthood.ts priesthood-finished-continuing; rod-priesthood | atlas-theology.test.ts:269–270 |
| G7 | **No ceased-suffering implication** — "Nothing here implies that earthly suffering has already ceased"; "The believer may encounter storms, grief and suffering while remaining anchored in hope"; "Salvation does not imply immunity from all present earthly suffering" | rod-liberation + qualification 4; explorers/salvation.ts qualifications; chapters/salvation.ts § 'Refuge, resurrection and inheritance' | atlas-theology.test.ts:331, 419 |
| G8 | **Believers not divine by nature** — "This does not make believers divine by nature" | chapters/dwelling-of-god.ts § 'The Spirit and the Church'; timeline.ts tl-16 | atlas-theology.test.ts (dwelling qualifications: 'distinct from the collective Church') |
| G9 | **Preservation ≠ removal of sin** — "Preservation of earthly life is not itself the removal of sin" | chapters/covenants-of-god.ts § 'Noah and preservation'; timeline.ts tl-05 | — (content pin) |
| G10 | **Without erasing Israel** — "God hath not cast away his people", "grafted", "without erasing Israel"; Hebrews 8:13 "concerns the former Mosaic covenant, not cancellation of every earlier divine promise" | explorers/covenants.ts (new); chapters/covenants-of-god.ts § 'The New Covenant' | atlas-theology.test.ts:133–136 |
| G11 | **Eden covering = illustrative interpretation** — "Scripture does not explicitly record an animal sacrifice at this point; reading the skins as the first sacrifice is an illustrative interpretation" | explorers/blood.ts blood-eden-covering | atlas-theology.test.ts:206–207 |
| G12 | **No genetic mechanism claims** — "Scripture supplies no chromosome count or genetic mechanism"; corrected plate removed the chromosome panel entirely | timeline.ts tl-12; chapters/promised-seed.ts; corrections.ts corr-chromosome-claims; gallery.ts atlas-plate-02 | atlas-theology.test.ts:496 |
| G13 | **Luke's maternal line is traditional** — "The interpretation that Luke records Mary's ancestry through Joseph as son-in-law is traditional, not explicitly stated by Luke"; "not forced into an unsupported genetic reconstruction" | chapters/promised-seed.ts § 'Two genealogies'; corrections.ts corr-luke-traditional-reading | — (content pin) |
| G14 | **Melchizedek identity open; 'Judahic' not an order name** — "His precise identity should not be asserted beyond Scripture"; "'Judahic' describes His tribal descent — it is not the formal name of His priestly order" | chapters/priesthood.ts; explorers/priesthood.ts priesthood-judah-order | atlas-theology.test.ts:255–256, 517 |
| G15 | **Omnipresence vs manifestation; fixed earthly sanctuary** — "Solomon's Temple was a fixed earthly sanctuary, not an eternal building"; 'the heaven and heaven of heavens cannot contain thee' (1 Kings 8:27 verbatim KJV on plate v3) | chapters/dwelling-of-god.ts; explorers/dwelling.ts; corrections.ts corr-temple-fixed-sanctuary; gallery.ts atlas-plate-06 | atlas-theology.test.ts:305–307 |
| G16 | **Sovereignty never lost; no legal transfer** — "God's sovereignty was never lost"; "does not explicitly teach that Adam legally transferred ownership of the earth to him"; plate 08 panel 2 author-mandated wording verbatim | explorers/kingdom.ts kingdom-sovereignty-and-stewardship; corrections.ts corr-sovereignty-never-lost; gallery.ts atlas-plate-08 | atlas-theology.test.ts:338–339 |
| G17 | **Millennium positions held as interpretations in disagreement** — "these positions are identified here as interpretations in disagreement — none is presented as universally established. The central certainty is Christ's everlasting reign and the final victory of God" | explorers/kingdom.ts kingdom-consummation; timeline.ts tl-18 | atlas-theology.test.ts:340–344 |
| G18 | **Sun/moon 'no need' ≠ cessation** — "the city 'had no need of the sun, neither of the moon, to shine in it' — this states the city's needlessness of them, not that these celestial bodies necessarily cease to exist" | explorers/paradise.ts paradise-light-and-life; corrections.ts corr-sun-moon-no-need; gallery.ts atlas-plate-09 | atlas-theology.test.ts:357–358 |
| G19 | **Marriage parallel illustrative** — "an illustrative theological connection, not a claim that Eden's marriage is a formal prophecy" | explorers/paradise.ts paradise-marriage-and-dominion; chapters/paradise-restored.ts (TR-13 mirror) | atlas-theology.test.ts:353, 572–576 |
| G20 | **Final city exceeds Eden — labelled interpretive comparison** — "The final city exceeds a simple return to Eden (the atlas's interpretive comparison; warrant: Revelation 21:22)" | explorers/paradise.ts paradise-presence-restored | atlas-theology.test.ts:576 |
| G21 | **Rod↔Spirit = synthesis, not definition** — "It is NOT an explicit definition in Psalm 110, and is presented as interpretation, never as the psalm's plain wording"; "a theological synthesis of Acts 2:33, Matthew 12:28 and John 16:7-15"; heavenly Zion "labelled theological synthesis" | explorers/rod-of-his-strength.ts rod-rod-spirit-synthesis, rod-heavenly-zion, qualifications 1 & 7 | atlas-theology.test.ts:410–411, 423 |
| G22 | **Holy Spirit a divine Person** — "never as an impersonal force"; "can be lied to and grieved" | rod-spirit-promise + qualification 2 | atlas-theology.test.ts:416–418, 439 |
| G23 | **No coercion of nations** — "Christians are not commissioned to conquer nations through coercion"; "The atlas never teaches that Christians are commissioned to conquer nations through coercion"; 'the weapons of our warfare are not carnal' | rod-willing-people + qualification 5 | atlas-theology.test.ts:420, 583 |
| G24 | **Already/not-yet; kingdom delivered up, not lost** — "the atlas does not collapse the 'already' into the 'not yet'"; "the kingdom is delivered up, not lost (the atlas's interpretive gloss on 1 Corinthians 15:24, 28)" | rod-progressive-subjection, rod-consummation + qualification 3 | atlas-theology.test.ts:421, 562 |
| G25 | **Atonement/kaphar semantics; flour exception** — kaphar "has a wider semantic range"; Romans 5:11 KJV 'atonement' = reconciliation; "Not every offering involved blood; Leviticus 5:11-13 provides a flour exception" | explorers/blood.ts blood-atonement-semantics; chapters/the-blood.ts | atlas-theology.test.ts:233–235 |
| G26 | **Two Abel testimonies not conflated** — "Abel's offering by faith (Hebrews 11:4) is distinct from his own blood crying from the ground (Genesis 4:10) … must not be conflated" | explorers/blood.ts blood-abel-offering-vs-blood | atlas-theology.test.ts:212 |
| G27 | **Threefold salvation framework labelled** — "theological teaching categories, not an explicit biblical triad" | explorers/salvation.ts threefold-salvation-framework | atlas-theology.test.ts:321 |
| G28 | **Moses/Aaron offices never merged** — "distinct offices that are never merged" | explorers/covenants.ts mosaic mediator; corrections.ts corr-moses-aaron-offices | atlas-theology.test.ts:104–105 |
| G29 | **Panorama chain lettering** — 'three golden chains lettered THE PROMISE, THE OATH and THE ANCHOR'; chains "an illustrative devotional framework drawn from Hebrews 6:17-20" | explorers/rod-of-his-strength.ts illustration; gallery.ts atlas-plate-11 | atlas-explorers.test.ts:538–539 |
| G30 | **Editorial statuses travel** — rod explorer and timeline are "Draft; unverified"; 'Draft · scripture unverified' status caption retained on epilogue surfaces; publication authorisation withheld (HOLD) | rod-of-his-strength.ts provenance/editorialStatus; timeline.ts header; registry.ts review note | atlas-theology.test.ts:469, 479–480 |

**Verification step built into production:** before lock of any cut, run the repository test suite (tests/biblical-atlas/) and additionally diff every on-screen card and narration line against this register; any deviation is a release blocker.

---

## 11. Production constraints observed in this blueprint

- No git operations were performed; only this file was written.
- No permissions, licences or clearances are claimed or fabricated: music and assets are categorised with 'clearance required' (§5.2, §4.3).
- No external correspondence has been sent or drafted for sending.
- No doctrine has been invented: all substantive teaching sentences cite an approved module entry; all new prose is marked `[DRAFT CONNECTIVE — requires authorial approval]`.
- KJV spelling preserved in all quotations; Australian/British English throughout.
- Regenerated collection v1 (MANIFEST.json, 33 files) is referenced as the print/presentation companion stream (posters and presentations per chapter can seed the video chapter cards); its stamp records "PENDING AUTHORIAL ACCEPTANCE" — treated as unaccepted for distribution purposes until confirmed (§11 note carried to D7).

---

## Decisions & authorisations required from David George

| # | Decision | Why it matters | Default if no decision |
|---|---|---|---|
| D1 | Approve the documentary structure and runtime envelope (prologue c. 4′; ten chapters c. 8–10′; epilogue c. 10′; total c. 110–125′), and the per-scene durations in §3 | Locks the edit template and budget envelope | Blueprint remains a draft; no production scheduling |
| D2 | Approve, amend or strike each `[DRAFT CONNECTIVE — requires authorial approval]` line (C1-N2, C1-N7, C2-N5, C3-N3, C4-N8, C5-N7, C6-N6, C7-N5, C8-N7, C9-N7, C10-N6, EPI-N16, SF-17 hook) | No connective may be recorded without authorial approval | Connectives struck; narration runs quotation-only |
| D3 | Confirm that the ten-chapter 1:1 mapping and registry order are final for screen, and that the epilogue uses the separately registered rod explorer without altering the ten-chapter canon | The registry is preserved unchanged by design (EV-ATLAS-04A) | Mapping stands as documented |
| D4 | Confirm the no-dates rule for all on-screen chronology (sequence only; `chronologicalCertainty` respected) | Prevents disputed chronological claims entering any cut | No dates anywhere |
| D5 | Confirm screen-use of plates whose gallery rows retain draft metadata while chapter illustration records are approved (atlas-plate-01 image2.png, atlas-plate-04 image14.jpg, atlas-plate-09 image19.jpg, atlas-plate-10 image20.jpg — all FINAL-011/012 authorially accepted at chapter level) | Gallery row vs illustration-record state distinction must be resolved before asset lock | Use approved chapter-illustration state (FINAL-011 §1/FINAL-012 acceptances) and cite it in the asset log |
| D6 | Plate 05 intake note: chain drawn reaching outward through the veil opening, captioned — recorded for authorial review. Confirm the approved plate stands as-is for screen, or commission a corrected motion-graphic variant (anchor containment per G2 is unaffected in the diagram animation NEW-06) | Visual precision on the single most-tested safeguard (G2) | Approved plate stands; NEW-06 animation enforces containment |
| D7 | Confirm acceptance status of regenerated collection v1 (MANIFEST.json stamp: pending authorial acceptance) for use as the poster/presentation companion stream and workbook tie-in | Podcast/video companions cite teaching-workbook-revised-v1 and posters | Treat as unaccepted; companions deferred |
| D8 | Authorise the music/sound clearance programme (§5.2 categories) and appoint the clearance log owner; confirm budget envelope for commissioned score vs library sync | No audio can be locked without clearance; no permissions are claimed here | Temp-reference-only edits; no distribution |
| D9 | Confirm KJV public-domain position for all distribution territories (KJV text is public domain in most territories; territory-specific claims to be verified before international distribution) | International release risk | Domestic-only release planning until verified |
| D10 | Confirm the publication HOLD applies to every multimedia tier (feature, chapter videos, shorts, podcast) until publication authorisation is separately given; approve the tiering at which the free educational tier remains meaningful (M11-07 dependency) | The HOLD is encoded in the platform guards; multimedia must not bypass it | All outputs remain internal/preview until HOLD lifts |
| D11 | Approve the NEW asset request list (§4.3, NEW-01…NEW-12) for commissioning, including the ram-only art-direction lock (NEW-07) and the containment-locked anchor animation (NEW-06) | Vendor briefs must carry the §10 register verbatim | No commissioning; storyboard stays on plates + motion type |
| D12 | Approve short-form and podcast concept lists (§7, §8) for production scheduling, including the safeguard-caption-fits-or-rescope rule | Prevents 60-second cuts from truncating safeguards | Concepts remain proposals |
| D13 | Confirm narrator/voice casting direction for KJV Scripture readings (NEW-11) — including pronunciation standards for KJV spellings ('Melchisedec', 'Beth-lehem', 'stedfast') | KJV identity must be audible as well as visible | Readings deferred |
| D14 | Ratify the verification gate: repository test suite (tests/biblical-atlas/) plus card-by-card diff against the §10 register before lock of any cut | Makes the safeguards machine-checked, not merely editorial | Gate stands as documented |

---

*Prepared under EV-ATLAS-M11 §M11-06. Sources: content/biblical-atlas/ (chapters ×10, timeline.ts tl-01…tl-19, explorers ×8 incl. rod-of-his-strength ×13 entries and salvation, genealogies, gallery.ts ×12 plates, sources.ts artwork ×20 files, front-matter.ts, corrections.ts ×10), lib/biblical-atlas/registry.ts, docs/biblical-atlas/regenerated-collection/v1/MANIFEST.json (33 files), tests/biblical-atlas/ (pinned safeguard assertions). All Scripture KJV. Draft blueprint — nothing herein is published, licensed or cleared.*
