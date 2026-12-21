/**
 * EV-ATLAS-04 §9 — Salvation explorer. Ark/Christ comparison is illustrative
 * typology; the threefold framework is labelled as theological teaching
 * categories; "Ark of Salvation" is not an explicit biblical title; salvation
 * does not imply immunity from earthly suffering.
 */
import type { AtlasThemeExplorer } from "../../../lib/biblical-atlas/types"

const ref = (reference: string) => ({ reference, translation: "KJV" })

const SALVATION_PROVENANCE =
  "Developed for EV-ATLAS-04 §9 from the cited Scriptures (KJV) and master " +
  "manuscript chapter 07 'Salvation' (sha256 aa2a5eda30489a46…). Draft; unverified."

const salvation: AtlasThemeExplorer = {
  id: "salvation",
  title: "Salvation",
  subtitle: "From the Ark of Noah to the refuge of Christ",
  christFocus:
    "Salvation reveals deliverance: the Ark preserved mortal life; Christ gives eternal life — anchored within the veil where the Forerunner has entered.",
  progressions: [
    {
      title: "The salvation progression",
      steps: [
        "Sin and its consequences",
        "Divine warning",
        "Grace",
        "Faith",
        "Refuge",
        "Preservation",
        "Redemption",
        "Eternal inheritance",
      ],
    },
  ],
  comparisonTables: [
    {
      title: "Noah's Ark and salvation in Christ — illustrative typology (not an explicit biblical title)",
      classification: "illustrative-typology",
      headers: ["Facet", "In Noah's deliverance", "In Christ's salvation"],
      rows: [
        ["Sin and its consequences", "The earth was filled with violence; the flood came (Genesis 6:5-13)", "The wages of sin is death (Romans 6:23)"],
        ["Divine warning", "God's longsuffering waited while the ark was preparing (1 Peter 3:20)", "The gospel warns and calls while the day of salvation lasts (2 Corinthians 6:2; Hebrews 3:7-8)"],
        ["Grace", "'Noah found grace in the eyes of the LORD' (Genesis 6:8)", "By grace are ye saved through faith (Ephesians 2:8)"],
        ["Faith", "Noah moved with fear and obeyed (Hebrews 11:7)", "Faith in Christ receives salvation (Romans 3:22; Ephesians 2:8)"],
        ["Refuge", "One ark of refuge; God shut him in (Genesis 7:16)", "'…who have fled for refuge to lay hold upon the hope set before us' (Hebrews 6:18)"],
        ["Preservation", "Eight souls preserved through water — mortal life preserved (1 Peter 3:20)", "Kept by the power of God through faith unto salvation (1 Peter 1:5); eternal life, never perishing (John 10:28)"],
        ["Redemption", "Deliverance from the flood's judgment", "Redemption through His blood, the forgiveness of sins (Ephesians 1:7)"],
        ["Eternal inheritance", "An inherited earth renewed after judgment (Genesis 8:11-12)", "'An inheritance incorruptible, and undefiled, and that fadeth not away, reserved in heaven for you' (1 Peter 1:4)"],
      ],
    },
  ],
  provisionSets: [
    {
      id: "threefold-salvation-framework",
      title: "The threefold salvation framework — theological teaching categories, not an explicit biblical triad",
      classification: "theological-interpretation",
      items: [
        {
          label: "Saved from sin's penalty — justification",
          reference: ref("Romans 5:9"),
          note: "'Being now justified by his blood, we shall be saved from wrath through him.' Completed standing: no condemnation (Romans 8:1).",
        },
        {
          label: "Being delivered from sin's power — sanctification",
          reference: ref("Romans 6:14"),
          note: "'Sin shall not have dominion over you.' Continuing deliverance: grace through faith working by love (Galatians 5:16; Ephesians 2:10).",
        },
        {
          label: "Ultimately delivered from sin's presence — glorification",
          reference: ref("Romans 8:23"),
          note: "'Waiting for the adoption, to wit, the redemption of our body.' Future hope (1 John 3:2).",
        },
      ],
    },
  ],
  entries: [
    {
      id: "salvation-human-condition",
      heading: "The human condition",
      body:
        "Sin brings guilt, alienation, bondage and death. Suffering and sickness belong to the fallen creation, but Scripture does not attribute every individual illness to personal sin (John 9:1-3). Salvation addresses guilt, dominion and ultimately the presence of sin.",
      scriptures: [ref("Romans 3:23"), ref("Romans 6:23"), ref("John 9:1-3"), ref("Ephesians 2:1-3")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-07-salvation"],
      relatedTimelineEventIds: ["tl-03-the-fall"],
      provenance: "Master manuscript chapter 07, section 'The human condition'.",
    },
    {
      id: "salvation-noahs-refuge",
      heading: "Noah's refuge",
      body:
        "Noah found grace, received divine instruction and obeyed by faith (Genesis 6:8-22; Hebrews 11:7). God shut him in the Ark (Genesis 7:16). Eight souls were preserved through the flood. Noah's altar followed deliverance, and the covenant promised preservation of earthly life (Genesis 8:20-22; 9:8-17).",
      scriptures: [ref("Genesis 6:8-22"), ref("Genesis 7:16"), ref("Genesis 8:20-22"), ref("Hebrews 11:7"), ref("Genesis 9:8-17")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-07-salvation", "ev-atlas-03-covenants-of-god"],
      relatedTimelineEventIds: ["tl-05-noah-preservation"],
      provenance: "Master manuscript chapter 07, section 'Noah's refuge'.",
    },
    {
      id: "salvation-greater-refuge",
      heading: "The greater refuge — analogy, not title",
      body:
        "First Peter 3:18-22 explicitly connects Noah's deliverance with baptism and Christ's resurrection. Calling Christ the 'Ark of Salvation' is an illustrative analogy, not a formal biblical title. The Ark preserved mortal life; Christ gives eternal life. The analogy does not promise immunity from earthly suffering.",
      scriptures: [ref("1 Peter 3:18-22"), ref("John 10:28"), ref("Hebrews 6:18")],
      classification: "illustrative-typology",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-07-salvation"],
      relatedTimelineEventIds: ["tl-05-noah-preservation", "tl-14-cross-resurrection"],
      provenance: "Master manuscript chapter 07, section 'The greater refuge'; EV-ATLAS-04 §9 safeguard.",
    },
    {
      id: "salvation-anchor-of-hope",
      heading: "The anchor of hope — promise and oath",
      body:
        "God confirmed His promise by oath, giving two immutable things in which it is impossible for God to lie (Hebrews 6:13-18). The controlling image: 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil' (Hebrews 6:19). The anchor is secured within the heavenly veil, where Jesus has entered as Forerunner — not in the sea of human distress.",
      scriptures: [ref("Hebrews 6:13-20"), ref("Genesis 22:16-18")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-07-salvation", "ev-atlas-05-priesthood"],
      relatedTimelineEventIds: ["tl-15-ascension-priesthood"],
      provenance: "Master manuscript chapter 07, section 'The anchor of hope'; EV-ATLAS-04 §9 (Hebrews 6:13-20).",
    },
    {
      id: "salvation-fullness",
      heading: "The fullness of salvation",
      body:
        "Redemption, forgiveness, justification, reconciliation, regeneration, sanctification and glorification describe complementary dimensions of salvation. Grace through faith is the basis; good works are its fruit (Ephesians 2:8-10). The resurrection of the body remains a future hope (Romans 8:23).",
      scriptures: [ref("Ephesians 1:7"), ref("Ephesians 2:8-10"), ref("Romans 5:9"), ref("Romans 8:23"), ref("Colossians 1:20-22")],
      classification: "theological-interpretation",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-07-salvation", "ev-atlas-04-the-blood"],
      relatedTimelineEventIds: ["tl-14-cross-resurrection"],
      provenance: "Master manuscript chapter 07, section 'The fullness of salvation'.",
    },
    {
      id: "salvation-darkness-to-inheritance",
      heading: "From darkness to inheritance",
      body:
        "God delivers believers from the power of darkness into the kingdom of His dear Son (Colossians 1:13-14). Christ's continuing intercession sustains hope, and the inheritance is reserved in heaven (1 Peter 1:3-5). The believer may encounter storms, grief and suffering while remaining anchored in hope; the promise is not that every storm disappears, but that the risen Forerunner has entered God's presence.",
      scriptures: [ref("Colossians 1:13-14"), ref("1 Peter 1:3-5"), ref("Hebrews 7:25")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-07-salvation", "ev-atlas-08-kingdom-of-god"],
      relatedTimelineEventIds: ["tl-15-ascension-priesthood", "tl-19-new-creation"],
      provenance: "Master manuscript chapter 07, sections 'From darkness to inheritance' and extended study.",
    },
  ],
  reflection: [
    "What did the Noahic covenant preserve?",
    "What does Peter explicitly connect with Noah's deliverance?",
    "How does resurrection complete the picture of salvation?",
  ],
  application: [
    "Read the foundational passages in context. Identify the explicit biblical teaching and distinguish it from illustrative parallels. How does this chapter reveal Christ? What response of faith, worship or obedience does it call for?",
  ],
  qualifications: [
    "'Ark of Salvation' is an illustrative analogy, never presented as an explicit biblical title for Christ.",
    "The Ark/Christ comparison is illustrative typology; 1 Peter 3:18-22 is the only explicit apostolic connection, and it is cited as such.",
    "Salvation does not imply immunity from all present earthly suffering.",
    "The threefold framework (penalty/power/presence) is a theological teaching category, not an explicit biblical triad.",
  ],
  relatedChapterIds: ["ev-atlas-07-salvation", "ev-atlas-03-covenants-of-god", "ev-atlas-05-priesthood"],
  relatedTimelineEventIds: ["tl-05-noah-preservation", "tl-14-cross-resurrection", "tl-15-ascension-priesthood"],
  editorialStatus: "draft",
  scriptureVerification: "unverified",
  provenance: SALVATION_PROVENANCE,
}

export default salvation
