/**
 * EV-ATLAS-04 §6 — Blood explorer. Progression and central distinction from
 * the master manuscript chapter 04; entries marked origin accordingly.
 * Safeguards: ram not lamb; Genesis 3 covering is illustrative; Abel's
 * offering ≠ Abel's blood; "atonement" ≠ always "covering" (kaphar range).
 */
import type { AtlasThemeExplorer } from "../../../lib/biblical-atlas/types"

const ref = (reference: string) => ({ reference, translation: "KJV" })

const BLOOD_PROVENANCE =
  "Developed for EV-ATLAS-04 §6 from the cited Scriptures (KJV) and master " +
  "manuscript chapter 04 'The Blood' (sha256 aa2a5eda30489a46…). Draft; unverified."

const blood: AtlasThemeExplorer = {
  id: "blood",
  title: "The Blood",
  subtitle: "From sacrificial covering to eternal redemption",
  christFocus:
    "The blood reveals the price: the former sacrifices could not take away sins; Christ's perfect sacrifice, offered once for all, obtains eternal redemption.",
  progressions: [
    {
      title: "The biblical progression of blood and redemption",
      steps: [
        "Adam and Eve's covering (illustrative)",
        "Abel's offering",
        "Noah's sacrifice",
        "Abraham's substitute — the ram",
        "Passover",
        "Mosaic covenant blood",
        "Day of Atonement",
        "Christ's perfect sacrifice",
      ],
    },
  ],
  comparisonTables: [
    {
      title: "Shadow and substance — the former sacrifices and Christ's offering",
      // Reclassified at authorial review (EV-ATLAS-FINAL-002 §1 TR-05, 2026-12-19): the table
      // summarises a Hebrews 9–10 framework and one cell ("covering") is atlas teaching vocabulary,
      // so the honest classification is theological interpretation, not explicit Scripture.
      classification: "theological-interpretation",
      headers: ["Aspect", "Former sacrifices (shadow)", "Christ's sacrifice (substance)"],
      rows: [
        ["Frequency", "Repeated daily and annually (Hebrews 10:11; 9:25)", "Once for all (Hebrews 10:10-12)"],
        ["Efficacy", "Could not take away sins (Hebrews 10:4)", "Puts away sin by the sacrifice of Himself (Hebrews 9:26)"],
        ["Remembrance", "Yearly remembrance of sins (Hebrews 10:3)", "Sins and iniquities remembered no more (Hebrews 10:17)"],
        ["Purification", "Appointed ceremonial purification (Hebrews 9:13)", "Cleanses the conscience from dead works (Hebrews 9:14)"],
        ["Sanctuary", "Earthly sanctuary, made with hands (Hebrews 9:1-11)", "Heaven itself, the presence of God (Hebrews 9:24)"],
        ["Redemption", "Covering under the appointed administration", "Eternal redemption obtained (Hebrews 9:12)"],
      ],
    },
  ],
  provisionSets: [
    {
      id: "seven-provisions-of-christs-blood",
      title: "The seven provisions of Christ's blood",
      classification: "explicit-scripture",
      items: [
        { label: "Forgiveness", reference: ref("Ephesians 1:7"), note: "'In whom we have redemption through his blood, the forgiveness of sins.'" },
        { label: "Justification", reference: ref("Romans 5:9"), note: "'Being now justified by his blood, we shall be saved from wrath through him.'" },
        { label: "Cleansing", reference: ref("1 John 1:7"), note: "'The blood of Jesus Christ his Son cleanseth us from all sin.' See also Hebrews 9:14 — conscience cleansed." },
        { label: "Reconciliation", reference: ref("Colossians 1:20-22"), note: "'Having made peace through the blood of his cross.' Note: Romans 5:11 uses 'atonement' in the KJV for reconciliation." },
        { label: "Sanctification", reference: ref("Hebrews 13:12"), note: "'That he might sanctify the people with his own blood.'" },
        { label: "Access", reference: ref("Hebrews 10:19-22"), note: "'Boldness to enter into the holiest by the blood of Jesus.'" },
        { label: "Eternal redemption", reference: ref("Hebrews 9:12"), note: "'Having obtained eternal redemption for us.' Hebrews 9:15 also connects His death with redemption of transgressions under the first covenant." },
      ],
    },
  ],
  entries: [
    {
      id: "blood-life-in-the-blood",
      heading: "Life in the blood",
      body:
        "Leviticus 17:11 connects blood with life and the altar: 'the life of the flesh is in the blood… it is the blood that maketh an atonement for the soul.' The wages of sin is death (Romans 6:23); Christ voluntarily gave His life (John 10:17-18). The significance of His blood is inseparable from His person and sacrificial death.",
      scriptures: [ref("Leviticus 17:11"), ref("Romans 6:23"), ref("John 10:17-18")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-04-the-blood"],
      relatedTimelineEventIds: ["tl-14-cross-resurrection"],
      provenance: "Master manuscript chapter 04, section 'Life in the blood'; references added.",
    },
    {
      id: "blood-eden-covering",
      heading: "Adam and Eve's covering — illustrative interpretation",
      body:
        "Genesis 3:21 records that the LORD God made coats of skins for Adam and his wife. Scripture does not explicitly record an animal sacrifice at this point; reading the skins as the first sacrifice is an illustrative interpretation, widely held but not an explicit statement of the text. What Genesis 3 does explicitly record is God's gracious provision of covering after the announcement of the promised Seed (Genesis 3:15).",
      scriptures: [ref("Genesis 3:15"), ref("Genesis 3:21")],
      classification: "theological-interpretation",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-04-the-blood", "ev-atlas-09-paradise-restored"],
      relatedTimelineEventIds: ["tl-03-the-fall", "tl-04-promised-seed"],
      provenance: BLOOD_PROVENANCE,
    },
    {
      id: "blood-abel-offering-vs-blood",
      heading: "Abel's offering and Abel's blood — two distinct testimonies",
      body:
        "Abel's offering by faith (Hebrews 11:4) is distinct from his own blood crying from the ground (Genesis 4:10). The first witnesses to acceptable worship through a blood offering; the second witnesses to innocent blood shed. Christ's blood speaks better things than that of Abel (Hebrews 12:24) — the two Abel references must not be conflated.",
      scriptures: [ref("Genesis 4:4"), ref("Genesis 4:10"), ref("Hebrews 11:4"), ref("Hebrews 12:24")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-04-the-blood"],
      relatedTimelineEventIds: [],
      provenance: "Master manuscript chapter 04, section 'From Abel to Abraham'; distinction preserved verbatim in substance.",
    },
    {
      id: "blood-abrahams-ram",
      heading: "Abraham's sacrificial substitute — a ram, not a lamb",
      body:
        "On Moriah, 'Abraham lifted up his eyes, and looked, and behold behind him a ram caught in a thicket by his horns' (Genesis 22:13). The substitute God provided for Isaac was a ram — not a lamb. Noah also sacrificed after deliverance (Genesis 8:20). Illustrations and teaching text must not substitute a lamb for the ram of Genesis 22:13.",
      scriptures: [ref("Genesis 22:13"), ref("Genesis 8:20")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-04-the-blood"],
      relatedTimelineEventIds: ["tl-06-abraham-promise", "tl-05-noah-preservation"],
      provenance: "Master manuscript chapter 04 and plate 04 caption (EV-ATLAS-01 §6 item 5).",
    },
    {
      id: "blood-passover-and-covenant",
      heading: "Passover and covenant blood",
      body:
        "The blood of the Passover lamb marked the houses of Israel (Exodus 12:7, 13). Paul identifies Christ as our Passover: 'Christ our passover is sacrificed for us' (1 Corinthians 5:7). Moses sprinkled covenant blood at Sinai (Exodus 24:8); Christ identified the cup with the New Covenant in His blood (Luke 22:20).",
      scriptures: [ref("Exodus 12:1-14"), ref("1 Corinthians 5:7"), ref("Exodus 24:3-8"), ref("Luke 22:20")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-04-the-blood", "ev-atlas-03-covenants-of-god"],
      relatedTimelineEventIds: ["tl-08-exodus", "tl-14-cross-resurrection"],
      provenance: "Master manuscript chapter 04, section 'Passover and covenant'.",
    },
    {
      id: "blood-annual-covering",
      heading: "The annual covering and its limits",
      body:
        "Leviticus 16 describes the Day of Atonement, including the slain goat and the goat sent away. Hebrews 10:3-4 explains the annual remembrance of sins and the inability of animal blood to take them away. The former administration provided appointed ceremonial purification, not the final removal of sin. Not every offering involved blood: Leviticus 5:11-13 provides a flour exception for the very poor.",
      scriptures: [ref("Leviticus 16:1-34"), ref("Hebrews 10:3-4"), ref("Leviticus 5:11-13")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-04-the-blood", "ev-atlas-05-priesthood"],
      relatedTimelineEventIds: ["tl-09-moses-law"],
      provenance: "Master manuscript chapter 04, section 'The annual covering'.",
    },
    {
      id: "blood-perfect-sacrifice",
      heading: "The perfect sacrifice — the central distinction",
      body:
        "Christ appeared to put away sin by the sacrifice of Himself (Hebrews 9:26). His offering is once for all, cleansing the conscience and obtaining eternal redemption (Hebrews 9:12-14; 10:10-14). Hebrews 9-10 is the principal explanatory framework: the former sacrifices were repeated and could not take away sins; Christ offered Himself once for all. Four things are therefore distinguished: ceremonial purification (Hebrews 9:13), sacrificial covering as a teaching description of the appointed administration, cleansing of conscience (Hebrews 9:14), and the actual removal of sins (Hebrews 9:26; 10:11-12).",
      scriptures: [ref("Hebrews 9:11-15"), ref("Hebrews 9:26"), ref("Hebrews 10:1-18")],
      classification: "theological-interpretation",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-04-the-blood", "ev-atlas-10-jesus-christ-the-centre"],
      relatedTimelineEventIds: ["tl-14-cross-resurrection"],
      provenance: "Master manuscript chapter 04, section 'The perfect sacrifice'; EV-ATLAS-04 §6 central distinction.",
    },
    {
      id: "blood-atonement-semantics",
      heading: "'Atonement' and kaphar — a word-study safeguard",
      body:
        "The Hebrew term kaphar has a wider semantic range than 'to cover', and the KJV uses 'atonement' in Romans 5:11 where the Greek speaks of reconciliation (katallage). The atlas therefore does not claim that every biblical use of the word atonement means merely covering; the teaching phrase 'sacrificial covering' describes the repeated, appointed administration of the Law, not a lexical definition imposed on every occurrence.",
      scriptures: [ref("Romans 5:11"), ref("Leviticus 17:11"), ref("Hebrews 10:4")],
      classification: "theological-interpretation",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-04-the-blood"],
      relatedTimelineEventIds: [],
      provenance: "Master manuscript chapter 04, section 'The perfect sacrifice' (kaphar note); EV-ATLAS-04 §6 safeguard.",
    },
  ],
  reflection: [
    "Why were sins remembered annually?",
    "What is the distinction between ceremonial purification and cleansing the conscience?",
    "How does Hebrews 9:15 connect both covenants?",
  ],
  application: [
    "Read the foundational passages in context. Identify the explicit biblical teaching and distinguish it from illustrative parallels. How does this chapter reveal Christ? What response of faith, worship or obedience does it call for?",
  ],
  qualifications: [
    "Genesis 3:21 records coats of skins; it does not explicitly record an animal sacrifice — the Eden covering is presented as illustrative interpretation only.",
    "Abel's offering (Hebrews 11:4) and Abel's shed blood (Genesis 4:10) are distinct testimonies and are never conflated.",
    "Abraham's substitute was a ram (Genesis 22:13), not a lamb.",
    "'Covering' is used as a teaching description of the former administration, not as a claim that every biblical use of 'atonement' means merely covering; kaphar has a wider semantic range and Romans 5:11 (KJV 'atonement') speaks of reconciliation.",
    "The former sacrifices could not take away sins; Christ's sacrifice is completed once for all and obtains eternal redemption (Hebrews 9-10).",
  ],
  relatedChapterIds: ["ev-atlas-04-the-blood", "ev-atlas-03-covenants-of-god", "ev-atlas-01-master-timeline"],
  relatedTimelineEventIds: ["tl-06-abraham-promise", "tl-08-exodus", "tl-09-moses-law", "tl-14-cross-resurrection"],
  editorialStatus: "draft",
  scriptureVerification: "unverified",
  provenance: BLOOD_PROVENANCE,
}

export default blood
