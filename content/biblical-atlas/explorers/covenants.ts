/**
 * EV-ATLAS-04 §5 — Typed covenant registry: the five covenants Scripture
 * explicitly designates. Eden is treated as introductory theological context
 * only — no disputed covenant classification is imposed. No sign is recorded
 * where Scripture does not identify one. Teaching text draws on the master
 * manuscript chapter 03 (origin noted per record); everything is draft and
 * unverified until human editorial review.
 */
import type { AtlasCovenant, AtlasProvisionSet } from "../../../lib/biblical-atlas/types"

const ref = (reference: string) => ({ reference, translation: "KJV" })

const COVENANT_PROVENANCE =
  "Developed for EV-ATLAS-04 §5 from the cited Scriptures (KJV) and the master " +
  "manifest chapter 03 'The Covenants of God' (sha256 aa2a5eda30489a46…). " +
  "Draft; unverified; not manuscript-verbatim where marked developed."

export const ATLAS_COVENANTS: readonly AtlasCovenant[] = [
  {
    id: "noahic",
    name: "Noahic Covenant",
    biblicalContext:
      "Established with Noah after the flood, extending to his descendants and every living creature; God promised that a flood would not again destroy all flesh.",
    parties: "God, Noah, his descendants, and every living creature (Genesis 9:8-10).",
    promises: [
      "No further universal flood to destroy all flesh (Genesis 9:11).",
      "Preservation of the created order (Genesis 8:22; 9:1-3).",
    ],
    obligations:
      "None imposed as conditions of the promise; the instructions of Genesis 9:1-7 (filling the earth, the sanctity of lifeblood) precede the covenant itself.",
    mediator: "None recorded — God declares the covenant directly.",
    sign:
      "The rainbow, explicitly established by Scripture: 'I do set my bow in the cloud' (Genesis 9:12-13).",
    sacrificialProvision:
      "Noah's altar and burnt offerings preceded the covenant (Genesis 8:20-22); the covenant itself prescribes no sacrificial system.",
    relationToPreceding:
      "The first covenant Scripture explicitly names; it preserves the world through which the promised Seed line continues (theological interpretation).",
    relationToChrist:
      "First Peter 3:18-22 explicitly connects Noah's deliverance through water with baptism and Christ's resurrection — an explicit apostolic typological reference.",
    scriptures: [ref("Genesis 8:20-22"), ref("Genesis 9:1-17"), ref("Isaiah 54:9"), ref("1 Peter 3:18-22")],
    relatedChapterIds: ["ev-atlas-03-covenants-of-god", "ev-atlas-07-salvation"],
    relatedTimelineEventIds: ["tl-05-noah-preservation"],
    editorialStatus: "draft",
    scriptureVerification: "unverified",
    provenance: COVENANT_PROVENANCE,
  },
  {
    id: "abrahamic",
    name: "Abrahamic Covenant",
    biblicalContext:
      "God called Abraham out of Ur and promised a people, a land and blessing for all nations; Abraham believed God and was counted righteous before circumcision and before the Mosaic Law.",
    parties: "God and Abraham, extending to his seed (Genesis 12:1-3; 15:18; 17:7).",
    promises: [
      "A great nation and a great name (Genesis 12:2).",
      "The land (Genesis 15:18).",
      "Blessing for all nations through his seed (Genesis 12:3; 22:18).",
      "An explicit divine oath (Genesis 22:16-18; Hebrews 6:13).",
    ],
    obligations:
      "Circumcision for Abraham's household as the covenant sign (Genesis 17:9-14); righteousness was counted through faith before that obligation (Genesis 15:6; Romans 4:9-12).",
    mediator: "None recorded — God binds Himself by oath (Hebrews 6:13).",
    sign: "Circumcision, explicitly established: 'my covenant shall be in your flesh' (Genesis 17:11-13).",
    sacrificialProvision:
      "The divided animals of Genesis 15:9-17, where God alone passes between the pieces; on Moriah the ram provided as the substitute (Genesis 22:13) — a ram, not a lamb.",
    relationToPreceding:
      "Narrows the promised-Seed line from Shem to Abraham's family (theological interpretation; the manuscript's progression treats it as the promise covenant).",
    relationToChrist:
      "Paul identifies the promised Seed with Christ (Galatians 3:16) and explains that the later Law does not annul the earlier promise (Galatians 3:17) — explicit apostolic teaching.",
    scriptures: [ref("Genesis 12:1-3"), ref("Genesis 15:1-18"), ref("Genesis 17:1-14"), ref("Genesis 22:13-18"), ref("Romans 4:1-25"), ref("Galatians 3:6-18")],
    relatedChapterIds: ["ev-atlas-03-covenants-of-god", "ev-atlas-02-promised-seed", "ev-atlas-04-the-blood"],
    relatedTimelineEventIds: ["tl-06-abraham-promise", "tl-04-promised-seed"],
    editorialStatus: "draft",
    scriptureVerification: "unverified",
    provenance: COVENANT_PROVENANCE,
  },
  {
    id: "mosaic",
    name: "Mosaic Covenant",
    biblicalContext:
      "Given at Sinai after the deliverance from Egypt: God delivered Israel to bring them to Himself, and the Law reveals sin and establishes a holy order of worship.",
    parties: "God and Israel (Exodus 19:3-6; 24:3-8).",
    promises: [
      "A peculiar treasure, a kingdom of priests, a holy nation — upon obedience (Exodus 19:5-6).",
      "Blessings and curses set before Israel (Deuteronomy 28).",
    ],
    obligations:
      "The whole Law, including the appointed sacrificial system; its repeated sacrifices could not perfect the conscience or take away sins (Hebrews 10:1-4).",
    mediator:
      "Moses mediated the Mosaic Covenant (Exodus 20:19; Galatians 3:19). Aaron served as high priest — distinct offices that are never merged (Exodus 28:1; Leviticus 8).",
    sign:
      "None identified in Scripture as a designated sign of the Sinai covenant. (The Sabbath is called a perpetual sign between God and Israel in Exodus 31:16-17; Scripture does not formally label it the covenant sign — no sign is invented here.)",
    sacrificialProvision:
      "Covenant blood sprinkled at ratification (Exodus 24:3-8); daily offerings and the annual Day of Atonement (Leviticus 16; Hebrews 10:1-4; 9:6-7).",
    relationToPreceding:
      "Added because of transgressions (Galatians 3:19); it does not annul the Abrahamic promise (Galatians 3:17).",
    relationToChrist:
      "The Law had a shadow of good things to come (Hebrews 10:1); Christ fulfils it (Matthew 5:17) and mediates a better covenant (Hebrews 8:6). Hebrews 8:13 concerns the former Mosaic covenant, not cancellation of every earlier divine promise.",
    scriptures: [ref("Exodus 19:3-8"), ref("Exodus 24:1-8"), ref("Exodus 31:16-17"), ref("Leviticus 16:1-34"), ref("Deuteronomy 28:1-2"), ref("Galatians 3:17-19"), ref("Hebrews 8:6-13"), ref("Hebrews 10:1-4")],
    relatedChapterIds: ["ev-atlas-03-covenants-of-god", "ev-atlas-05-priesthood", "ev-atlas-04-the-blood"],
    relatedTimelineEventIds: ["tl-08-exodus", "tl-09-moses-law"],
    editorialStatus: "draft",
    scriptureVerification: "unverified",
    provenance: COVENANT_PROVENANCE,
  },
  {
    id: "davidic",
    name: "Davidic Covenant",
    biblicalContext:
      "Given through Nathan the prophet after David sought to build a house for God; God promised instead a house, throne and kingdom for David's line.",
    parties: "God and David's house (2 Samuel 7:11-16).",
    promises: [
      "A house established for ever (2 Samuel 7:11-13).",
      "A throne established for ever (2 Samuel 7:13, 16; Psalm 89:35-37).",
      "An immediate historical setting in Solomon and, in Christian fulfilment, an everlasting reign in Jesus (Luke 1:32-33).",
    ],
    obligations:
      "No condition attached to the everlasting promise; correction for iniquity was promised without removing mercy (2 Samuel 7:14-15).",
    mediator: "None recorded — the promise was delivered through Nathan the prophet (2 Samuel 7:4), a messenger, not a covenant mediator.",
    sign: "None identified in Scripture for the Davidic covenant.",
    sacrificialProvision:
      "No sacrificial provision distinctive to this covenant; David's sacrifices attended the ark's restoration (2 Samuel 6:13) but the covenant itself prescribes none.",
    relationToPreceding:
      "Fulfils the Judah sceptre expectation (Genesis 49:10 — theological interpretation) within the Abrahamic promise line.",
    relationToChrist:
      "The angel announces the throne of his father David for Jesus (Luke 1:32-33 — explicit); Peter preaches the resurrection of Christ as the fulfilment of the Davidic promise (Acts 2:29-36).",
    scriptures: [ref("2 Samuel 7:4-17"), ref("Psalm 89:3-4"), ref("Psalm 89:35-37"), ref("Genesis 49:10"), ref("Luke 1:32-33"), ref("Acts 2:29-36"), ref("Revelation 22:16")],
    relatedChapterIds: ["ev-atlas-08-kingdom-of-god", "ev-atlas-03-covenants-of-god"],
    relatedTimelineEventIds: ["tl-10-david-kingdom"],
    editorialStatus: "draft",
    scriptureVerification: "unverified",
    provenance: COVENANT_PROVENANCE,
  },
  {
    id: "new",
    name: "New Covenant",
    biblicalContext:
      "Promised by Jeremiah to Israel in the shadow of exile — 'Behold, the days come, saith the LORD, that I will make a new covenant with the house of Israel, and with the house of Judah' (Jeremiah 31:31) — and instituted by Christ at the Last Supper.",
    parties:
      "Jeremiah's original context: the house of Israel and the house of Judah (Jeremiah 31:31). New Testament application extends participation to Gentiles by faith, grafted in (Romans 11:17-24; Ephesians 2:11-22) — without erasing Israel, for 'God hath not cast away his people' (Romans 11:1-2).",
    promises: [
      "Transformation — God's laws written on hearts (Hebrews 8:10).",
      "Relationship — 'I will be to them a God, and they shall be to me a people' (Hebrews 8:10).",
      "Revelation — 'all shall know me' (Hebrews 8:11).",
      "Forgiveness — sins and iniquities remembered no more (Hebrews 8:12).",
    ],
    obligations:
      "Received rather than earned: a covenant of grace secured by Christ, not by the merit of the worshipper; faith and obedience flow from the transformed heart (Hebrews 8:10; Ephesians 2:8-10 — theological interpretation).",
    mediator:
      "Christ is the Surety of the better covenant (Hebrews 7:22) and its Mediator (Hebrews 8:6; Hebrews 9:15; Hebrews 12:24) — the explicit New Testament statement.",
    sign:
      "None formally designated in Scripture. The Lord's Supper remembers Christ's death rather than repeating His sacrifice (Luke 22:19; 1 Corinthians 11:23-26); Scripture does not label it a covenant sign, so none is invented here.",
    sacrificialProvision:
      "Christ's one offering of Himself obtains eternal redemption (Hebrews 9:11-15, 26; 10:10-14); the cup is 'the new testament in my blood' (Luke 22:20).",
    relationToPreceding:
      "Hebrews 8:13 concerns the former Mosaic covenant growing old — not cancellation of every earlier divine promise; the promise and oath of the Abrahamic covenant remain (Hebrews 6:13-18).",
    relationToChrist:
      "He is simultaneously Mediator, Surety, sacrifice and everlasting High Priest of this covenant (Hebrews 7:22-25; Hebrews 8:6; Hebrews 9:15) — Christ is the Surety of the better covenant.",
    scriptures: [ref("Jeremiah 31:31-34"), ref("Hebrews 8:6-13"), ref("Hebrews 9:11-15"), ref("Hebrews 10:10-18"), ref("Luke 22:20"), ref("1 Corinthians 11:23-26"), ref("Romans 11:1-2"), ref("Romans 11:17-29"), ref("Ephesians 2:11-22")],
    relatedChapterIds: ["ev-atlas-03-covenants-of-god", "ev-atlas-04-the-blood", "ev-atlas-05-priesthood", "ev-atlas-10-jesus-christ-the-centre"],
    relatedTimelineEventIds: ["tl-11-prophetic-revelation", "tl-14-cross-resurrection"],
    editorialStatus: "draft",
    scriptureVerification: "unverified",
    provenance: COVENANT_PROVENANCE,
  },
]

/** Eden — introductory theological context, deliberately NOT a covenant record (EV-ATLAS-04 §5). */
export const EDEN_CONTEXT = {
  heading: "Eden — introductory theological context",
  body:
    "The atlas presents Eden as the setting of creation, fellowship and the fall, and of the creation mandate (Genesis 1:26-28; 2-3). Scripture does not formally designate an Edenic covenant, and this registry imposes no disputed covenant classification upon it. The first covenant Scripture explicitly names is the Noahic.",
  scriptures: [ref("Genesis 1:26-28"), ref("Genesis 2:8-17"), ref("Genesis 3:1-24")],
  classification: "theological-interpretation" as const,
}

/**
 * The four New Covenant provisions — dedicated interactive section
 * (EV-ATLAS-04 §5, Hebrews 8:10-12 / Jeremiah 31:33-34).
 */
export const NEW_COVENANT_PROVISIONS: AtlasProvisionSet = {
  id: "new-covenant-four-provisions",
  title: "The four provisions of the New Covenant (Hebrews 8:10-12)",
  classification: "explicit-scripture",
  items: [
    {
      label: "Transformation — God's laws written in minds and hearts",
      reference: ref("Hebrews 8:10"),
      note: "Jeremiah 31:33: 'I will put my law in their inward parts, and write it in their hearts.' Obedience is not merely external conformity.",
    },
    {
      label: "Relationship — God shall be their God, and they shall be His people",
      reference: ref("Hebrews 8:10"),
      note: "Jeremiah 31:33: '…and will be their God, and they shall be my people.' Covenant relationship is established by God Himself. (Quotation per the five collated KJV witnesses; the subject is carried from the preceding clause, 'I will put my law in their inward parts'. Corrected at authorial review EV-ATLAS-FINAL-002 §1 TR-04, 2026-12-19.)",
    },
    {
      label: "Revelation — all shall know Him",
      reference: ref("Hebrews 8:11"),
      note: "Jeremiah 31:34: 'they shall all know me, from the least of them unto the greatest.' Knowledge of God becomes a defining covenant privilege.",
    },
    {
      label: "Forgiveness — sins and iniquities remembered no more",
      reference: ref("Hebrews 8:12"),
      note: "Jeremiah 31:34: 'I will forgive their iniquity, and I will remember their sin no more.' Secured by Christ, not by the merit of the worshipper.",
    },
  ],
}

/**
 * Jeremiah's original context and the New Testament application —
 * Israel preserved, Gentile participation honestly described (EV-ATLAS-04 §5).
 */
export const NEW_COVENANT_CONTEXT = {
  heading: "Jeremiah's context and the New Testament application",
  paragraphs: [
    "Jeremiah prophesied the new covenant to Judah on the edge of exile (Jeremiah 31:31-34): its original addressees are the house of Israel and the house of Judah, and its promise is restoration after judgment — 'I will turn their mourning into joy' (Jeremiah 31:13). The covenant is made 'not according to the covenant that I made with their fathers' (Jeremiah 31:32) — a contrast with Sinai, not with the Abrahamic promise.",
    "The New Testament applies Jeremiah's prophecy to Christ's work: Hebrews 8 quotes Jeremiah 31:31-34 in full as the charter of the better covenant Christ mediates, and Jesus identifies the cup with 'the new testament in my blood' (Luke 22:20; 1 Corinthians 11:25). Gentiles participate by faith — grafted into the cultivated olive tree (Romans 11:17-24), made nigh and fellow-heirs in Christ (Ephesians 2:11-22; 3:6) — while Paul insists that 'God hath not cast away his people' (Romans 11:1-2, 25-29). The atlas therefore presents the New Testament application without erasing Israel and without misrepresenting Gentile participation as replacement.",
  ],
  scriptures: [ref("Jeremiah 31:31-34"), ref("Hebrews 8:6-13"), ref("Luke 22:20"), ref("Romans 11:1-2"), ref("Romans 11:17-29"), ref("Ephesians 2:11-22"), ref("Ephesians 3:6")],
  classification: "theological-interpretation" as const,
}
