/**
 * EV-ATLAS-04A — "The Rod of His Strength" concluding epilogue explorer.
 *
 * Registered SEPARATELY from the six thematic explorers and from the
 * canonical ten-chapter registry (which is preserved unchanged). All content
 * is newly developed from the cited Scriptures (KJV): draft, unverified,
 * theological synthesis labelled as such.
 *
 * Safeguards (EV-ATLAS-04A): the rod↔Spirit identification is theological
 * synthesis, not an explicit Psalm 110 definition; the Holy Spirit is a
 * divine Person, never an impersonal force; Christ's present reign is
 * distinguished from its future consummation; no implication that earthly
 * suffering has ceased or that the Church conquers nations by coercion.
 */
import type { AtlasThemeExplorer } from "../../../lib/biblical-atlas/types"

const ref = (reference: string) => ({ reference, translation: "KJV" })

const ROD_PROVENANCE =
  "Newly developed for the EV-ATLAS-04A epilogue from the cited Scriptures " +
  "(KJV), synthesising master manuscript chapters 04, 05, 07, 08 and 10 " +
  "(sha256 aa2a5eda30489a46…). Not manuscript text. Draft; unverified."

const rodOfHisStrength: AtlasThemeExplorer = {
  id: "rod-of-his-strength",
  title: "The Rod of His Strength",
  subtitle: "From heavenly Zion to the nations of the earth — the grand concluding theological synthesis",
  christFocus:
    "Jesus Christ is the centre: enthroned at the right hand of the Father, priest for ever after the order of Melchizedek, reigning until every enemy is subdued and death itself is destroyed.",
  progressions: [
    {
      title: "Redemption in three movements",
      steps: [
        "Past — redemption accomplished (the cross, Hebrews 9:26)",
        "Present — redemption administered (intercession and the Spirit, Hebrews 7:25; John 16:14)",
        "Future — redemption consummated (the appearing, Hebrews 9:28)",
      ],
    },
    {
      title: "From Zion to the nations",
      steps: [
        "Christ enthroned at the right hand (Psalm 110:1)",
        "The rod of strength sent forth from Zion (Psalm 110:2)",
        "A willing people in the day of His power (Psalm 110:3)",
        "Priest for ever — intercession continues (Psalm 110:4)",
        "The Spirit applies redemption, delivering from darkness (Acts 2:33; Colossians 1:13-14)",
        "Kings and nations under His sovereign authority (Psalm 110:5-6; Revelation 1:5)",
        "The King drinks of the brook in the way, therefore lifts up the head (Psalm 110:7)",
        "Enemies progressively subdued (1 Corinthians 15:25)",
        "Death destroyed; the kingdom delivered up to the Father (1 Corinthians 15:24-28)",
      ],
    },
  ],
  comparisonTables: [
    {
      title: "The central teaching framework — accomplished, administered, consummated",
      classification: "theological-interpretation",
      headers: ["Movement", "What Scripture says", "Principal references"],
      rows: [
        ["Past — Redemption accomplished", "Christ appeared once to put away sin by the sacrifice of Himself; 'It is finished'", "Hebrews 9:26; John 19:30"],
        ["Present — Redemption administered", "He ever liveth to make intercession; the Spirit of truth receives of Christ's and shews it; believers are delivered from the power of darkness", "Hebrews 7:25; John 16:13-15; Acts 2:33; Colossians 1:13"],
        ["Future — Redemption consummated", "He shall appear the second time without sin unto salvation; the last enemy, death, is destroyed; God all in all", "Hebrews 9:28; 1 Corinthians 15:24-28; Revelation 21:3-5"],
      ],
    },
  ],
  provisionSets: [
    {
      id: "rod-threefold-framework",
      title: "The threefold framework of redemption",
      classification: "theological-interpretation",
      items: [
        {
          label: "Past — Redemption accomplished",
          reference: ref("Hebrews 9:24-28"),
          note: "Christ entered heaven itself and was offered once to bear the sins of many; the offering is finished and never repeated (Hebrews 10:12).",
        },
        {
          label: "Present — Redemption administered",
          reference: ref("Hebrews 7:25"),
          note: "The ascended Christ intercedes, and the Holy Spirit — a divine Person, not an impersonal force — applies what Christ accomplished (John 16:7-15; Acts 5:3-4).",
        },
        {
          label: "Future — Redemption consummated",
          reference: ref("1 Corinthians 15:24-28"),
          note: "He must reign till all enemies are put under His feet; the last enemy, death, is destroyed, and the kingdom is delivered up to the Father.",
        },
      ],
    },
  ],
  entries: [
    {
      id: "rod-enthroned",
      heading: "Christ enthroned at the right hand of the Father",
      body:
        "'The LORD said unto my Lord, Sit thou at my right hand, until I make thine enemies thy footstool' (Psalm 110:1). Peter applies this to the risen Christ: God hath made that same Jesus both Lord and Christ, exalted by the right hand of God (Acts 2:33-36). He is set down at the right hand of the throne of the Majesty (Hebrews 12:2; 8:1), far above all principality and power, with all things under His feet as head over all things to the Church (Ephesians 1:20-23).",
      scriptures: [ref("Psalm 110:1"), ref("Acts 2:33-36"), ref("Ephesians 1:20-23"), ref("Hebrews 12:2"), ref("Hebrews 8:1")],
      classification: "explicit-scripture",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-10-jesus-christ-the-centre", "ev-atlas-05-priesthood"],
      relatedTimelineEventIds: ["tl-15-ascension-priesthood"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-heavenly-zion",
      heading: "Heavenly Zion",
      body:
        "Psalm 110:2 sends the rod of God's strength forth 'out of Zion'. Hebrews 12:22-24 identifies the assembly's destination as 'mount Sion, and unto the city of the living God, the heavenly Jerusalem' — where Jesus the mediator of the new covenant reigns. Reading Psalm 110's Zion as the heavenly Zion from which Christ reigns is a theological synthesis of the two passages: Psalm 110 itself names Zion without defining which; the connection is interpretive, and is labelled as such.",
      scriptures: [ref("Psalm 110:2"), ref("Hebrews 12:22-24"), ref("Psalm 2:6")],
      classification: "theological-interpretation",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-10-jesus-christ-the-centre", "ev-atlas-06-dwelling-of-god"],
      relatedTimelineEventIds: ["tl-15-ascension-priesthood"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-the-rod",
      heading: "The rod of Christ's royal strength and authority",
      body:
        "'The LORD shall send the rod of thy strength out of Zion: rule thou in the midst of thine enemies' (Psalm 110:2). The rod is the emblem of His royal authority exercised among enemies; Revelation 19:15 speaks of Him ruling the nations with a rod of iron. Psalm 110 does not explicitly define the rod, and the atlas does not present any definition as the psalm's own words.",
      scriptures: [ref("Psalm 110:2"), ref("Revelation 19:15"), ref("Psalm 2:9"), ref("Matthew 28:18")],
      classification: "explicit-scripture",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god", "ev-atlas-10-jesus-christ-the-centre"],
      relatedTimelineEventIds: ["tl-13-earthly-ministry", "tl-18-return-of-christ"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-rod-spirit-synthesis",
      heading: "The rod and the Spirit — a labelled theological synthesis",
      body:
        "This atlas teaches that the rod of Christ's strength is executed in the present age through the ministry of the Holy Spirit, whom the exalted Christ poured out (Acts 2:33): Christ casts out demons by the Spirit of God, and thereby the kingdom arrives (Matthew 12:28); the Spirit convicts, teaches and glorifies Christ, receiving what is Christ's and declaring it (John 16:7-15). That identification — the rod with the Holy Spirit's execution of Christ's authority — is a theological synthesis drawn from these passages. It is NOT an explicit definition in Psalm 110, and is presented as interpretation, never as the psalm's plain wording.",
      scriptures: [ref("Acts 2:33"), ref("Matthew 12:28"), ref("John 16:7-15"), ref("Psalm 110:2")],
      classification: "theological-interpretation",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god", "ev-atlas-10-jesus-christ-the-centre"],
      relatedTimelineEventIds: ["tl-16-pentecost-church"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-priesthood",
      heading: "Christ's everlasting priesthood",
      body:
        "'The LORD hath sworn, and will not repent, Thou art a priest for ever after the order of Melchizedek' (Psalm 110:4). The throne of verse 1 and the priesthood of verse 4 are united in one Person: He is able to save them to the uttermost that come unto God by him, seeing he ever liveth to make intercession (Hebrews 7:25). His sacrifice is completed; His priestly intercession continues — the continuing intercession is not another sacrifice.",
      scriptures: [ref("Psalm 110:4"), ref("Hebrews 7:20-28"), ref("Hebrews 7:25"), ref("Hebrews 9:24")],
      classification: "explicit-scripture",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-05-priesthood"],
      relatedTimelineEventIds: ["tl-15-ascension-priesthood"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-spirit-promise",
      heading: "The promise and outpouring of the Holy Spirit",
      body:
        "The Father's promise — 'I will pour out my spirit upon all flesh' (Joel 2:28) — was fulfilled at Pentecost: 'this Jesus hath God raised up… and having received of the Father the promise of the Holy Ghost, he hath shed forth this, which ye now see and hear' (Acts 2:32-33). The Spirit is a divine Person who can be lied to and grieved (Acts 5:3-4; Ephesians 4:30) — never presented in this atlas as an impersonal force.",
      scriptures: [ref("Joel 2:28"), ref("Acts 2:32-33"), ref("Acts 5:3-4"), ref("John 16:7"), ref("Ephesians 4:30")],
      classification: "explicit-scripture",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-06-dwelling-of-god", "ev-atlas-10-jesus-christ-the-centre"],
      relatedTimelineEventIds: ["tl-16-pentecost-church"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-spirit-application",
      heading: "The Spirit's present application of Christ's accomplished redemption",
      body:
        "The Spirit of truth guides into all truth, receives of Christ's and shews it, and glorifies Christ (John 16:13-14). What the cross accomplished once for all is administered now: the Spirit convicts of sin, righteousness and judgment (John 16:8), regenerates (John 3:5-8), and writes the law of the New Covenant on hearts (Hebrews 8:10; Jeremiah 31:33). Redemption accomplished is past and finished; redemption administered is the Spirit's present ministry of the finished work.",
      scriptures: [ref("John 16:7-15"), ref("John 3:5-8"), ref("Hebrews 8:10"), ref("Jeremiah 31:33"), ref("Titus 3:5-6")],
      classification: "theological-interpretation",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-07-salvation", "ev-atlas-03-covenants-of-god"],
      relatedTimelineEventIds: ["tl-16-pentecost-church"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-liberation",
      heading: "Liberation from sin, darkness and bondage",
      body:
        "God delivers believers from the power of darkness and translates them into the kingdom of His dear Son, in whom we have redemption through His blood, the forgiveness of sins (Colossians 1:13-14). Christ binds the strong man and spoils his goods (Matthew 12:28-29). This liberation from sin's dominion is present and real; it is not a claim that earthly suffering has ceased — the believer may still encounter storms, grief and suffering while anchored in hope.",
      scriptures: [ref("Colossians 1:13-14"), ref("Matthew 12:28-29"), ref("Romans 6:14"), ref("John 8:36")],
      classification: "explicit-scripture",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-07-salvation", "ev-atlas-08-kingdom-of-god"],
      relatedTimelineEventIds: ["tl-16-pentecost-church"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-refuge-ark",
      heading: "Refuge in Christ — illustrated through the Ark of Salvation",
      body:
        "We have fled for refuge to lay hold upon the hope set before us (Hebrews 6:18). The atlas illustrates this refuge through Noah's ark: one appointed refuge, God's warning before judgment, preservation inside. 'Ark of Salvation' remains an illustrative analogy, not a formal biblical title for Christ (manuscript chapter 07). The anchor of that hope enters within the heavenly veil, where Jesus the Forerunner has entered (Hebrews 6:19-20) — depicted in the diagram above with the anchor inside the veil.",
      scriptures: [ref("Hebrews 6:18-20"), ref("Genesis 7:16"), ref("1 Peter 3:20")],
      classification: "illustrative-typology",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-07-salvation", "ev-atlas-05-priesthood"],
      relatedTimelineEventIds: ["tl-05-noah-preservation", "tl-15-ascension-priesthood"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-willing-people",
      heading: "The willing people in the day of His power",
      body:
        "'Thy people shall be willing in the day of thy power, in the beauties of holiness' (Psalm 110:3). The rod's rule produces willing hearts, not conscripts: Christ gave Himself for us, that He might redeem us from all iniquity, and purify unto Himself a peculiar people, zealous of good works (Titus 2:14); the Spirit's present ministry applies that finished work, so believers offer up spiritual sacrifices acceptable to God by Jesus Christ (1 Peter 2:5). Participation in Christ's mission is by witness, service and the gospel — 'the weapons of our warfare are not carnal' (2 Corinthians 10:3-4). The atlas never teaches that Christians are commissioned to conquer nations through coercion. (Titus 2:14 attributed to Christ's self-giving at authorial review EV-ATLAS-FINAL-002 §1 TR-14, 2026-12-19.)",
      scriptures: [ref("Psalm 110:3"), ref("2 Corinthians 10:3-4"), ref("Titus 2:14"), ref("1 Peter 2:5"), ref("Acts 1:8")],
      classification: "explicit-scripture",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-05-priesthood", "ev-atlas-08-kingdom-of-god"],
      relatedTimelineEventIds: ["tl-16-pentecost-church"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-nations-and-kings",
      heading: "Sovereign authority over nations and earthly kings",
      body:
        "The kings of the earth set themselves against the LORD and His Anointed; He that sitteth in the heavens laughs, yet has He set His King upon His holy hill of Zion, and the Son is given the nations for an inheritance (Psalm 2:2-8). 'The Lord at thy right hand shall strike through kings in the day of his wrath. He shall judge among the heathen' (Psalm 110:5-6). The psalm completes its portrait of the King: 'He shall drink of the brook in the way: therefore shall he lift up the head' (Psalm 110:7) — refreshment in the way of humiliation before the exaltation, read by the atlas as an illustrative picture of the humbled-then-crowned Messiah, not a lexical definition. Jesus Christ is 'the prince of the kings of the earth' (Revelation 1:5); every throne exists under His sovereign authority, whether acknowledged or not. (Psalm 110:5-7 exposition completed and KJV syntax restored at authorial review EV-ATLAS-FINAL-002 §1 TR-14, 2026-12-19.)",
      scriptures: [ref("Psalm 2:1-9"), ref("Psalm 110:5-7"), ref("Revelation 1:5"), ref("Daniel 2:44")],
      classification: "explicit-scripture",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god"],
      relatedTimelineEventIds: ["tl-18-return-of-christ"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-progressive-subjection",
      heading: "The progressive subjection of enemies",
      body:
        "The reign continues 'until I make thine enemies thy footstool' (Psalm 110:1): 'for he must reign, till he hath put all enemies under his feet' (1 Corinthians 15:25). The subjection is progressive and certain — the kingdom arrives with power in Christ's ministry (Matthew 12:28), advances as the gospel is witnessed (Acts 1:8), and will be manifest when every rule and authority is put down. Present kingdom realities are distinguished from the future consummation; the atlas does not collapse the 'already' into the 'not yet'.",
      scriptures: [ref("Psalm 110:1"), ref("1 Corinthians 15:24-26"), ref("Matthew 12:28"), ref("Acts 1:8"), ref("Hebrews 10:12-13")],
      classification: "theological-interpretation",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god", "ev-atlas-10-jesus-christ-the-centre"],
      relatedTimelineEventIds: ["tl-18-return-of-christ"],
      provenance: ROD_PROVENANCE,
    },
    {
      id: "rod-consummation",
      heading: "The final destruction of death and the consummation of the Kingdom",
      body:
        "'The last enemy that shall be destroyed is death' (1 Corinthians 15:26). When all things are subdued, the Son Himself becomes subject to the Father, 'that God may be all in all' (1 Corinthians 15:28). Death and hell are cast into the lake of fire (Revelation 20:14); God dwells with men, wipes away all tears, and makes all things new (Revelation 21:3-5). Christ shall appear the second time without sin unto salvation (Hebrews 9:28) — the kingdom is delivered up, not lost (the atlas's interpretive gloss on 1 Corinthians 15:24, 28) — and the Redeemer is worshipped for ever (Revelation 5:12-13).",
      scriptures: [ref("1 Corinthians 15:24-28"), ref("Revelation 20:14"), ref("Revelation 21:3-5"), ref("Hebrews 9:28"), ref("Revelation 5:12-13")],
      classification: "explicit-scripture",
      origin: "newly-developed",
      relatedChapterIds: ["ev-atlas-09-paradise-restored", "ev-atlas-10-jesus-christ-the-centre"],
      relatedTimelineEventIds: ["tl-18-return-of-christ", "tl-19-new-creation"],
      provenance: ROD_PROVENANCE,
    },
  ],
  reflection: [
    "How does Psalm 110 hold throne and priesthood together in one Person?",
    "What is the difference between redemption accomplished, administered and consummated?",
    "How does the Spirit's present ministry show that Christ's reign is already real, though not yet consummated?",
    "Why must 'willing in the day of thy power' never be read as a commission to coerce?",
  ],
  application: [
    "Read Psalm 110:1-7 in context, then follow its New Testament citations (Matthew 22:41-46; Acts 2:34-36; Hebrews 1:13; 5:5-10; 7:11-28). Identify what is explicit and what is synthesis. Then ask what response of faith, worship, witness and patient hope the reigning, interceding Christ calls for this week.",
  ],
  qualifications: [
    "The identification of the rod with the Holy Spirit's execution of Christ's authority is a theological synthesis of Acts 2:33, Matthew 12:28 and John 16:7-15 — NOT an explicit definition in Psalm 110, and labelled as interpretation wherever it appears.",
    "The Holy Spirit is presented as a divine Person — He teaches, testifies, can be lied to and grieved (John 16:13; Acts 5:3-4; Ephesians 4:30) — never as an impersonal force.",
    "Christ's present reign (Psalm 110:1-2; 1 Corinthians 15:25) is distinguished from its future consummation (1 Corinthians 15:24-28); the 'already' is never collapsed into the 'not yet'.",
    "Nothing here implies that earthly suffering has already ceased: liberation from sin's dominion coexists with storms, grief and suffering in the present age.",
    "Christians are not commissioned to conquer nations through coercion: the people are made willing (Psalm 110:3) and the weapons of the warfare are not carnal (2 Corinthians 10:3-4).",
    "'Ark of Salvation' is an illustrative analogy, not a formal biblical title for Christ.",
    "Psalm 110's Zion is read as heavenly Zion in connection with Hebrews 12:22-24 — a labelled theological synthesis, not the psalm's explicit definition.",
  ],
  relatedChapterIds: [
    "ev-atlas-05-priesthood",
    "ev-atlas-07-salvation",
    "ev-atlas-08-kingdom-of-god",
    "ev-atlas-10-jesus-christ-the-centre",
  ],
  relatedTimelineEventIds: [
    "tl-14-cross-resurrection",
    "tl-15-ascension-priesthood",
    "tl-16-pentecost-church",
    "tl-18-return-of-christ",
    "tl-19-new-creation",
  ],
  illustration: {
    src: "/api/biblical-atlas/artwork/epilogue-panorama-rod-dove_v1.png",
    alt: "The Rod of His Strength and the Ark of Salvation: Christ enthroned in Heavenly Zion holding the rod of royal authority, the majestic white dove before Him, three golden chains lettered THE PROMISE, THE OATH and THE ANCHOR reaching from a heavenly anchor to the Ark of Salvation, liberated humanity climbing into the ark from a stormy sea, and earthly kings submitting below.",
    caption: "Approved master panorama for the epilogue (R8 acceptance, David George, 2026-12-18). The three chains are an illustrative devotional framework drawn from Hebrews 6:17-20 — the promise and oath are the two immutable things, and hope is the anchor of the soul.",
    artworkState: "approved",
  },
  editorialStatus: "draft",
  scriptureVerification: "unverified",
  provenance: ROD_PROVENANCE,
}

export default rodOfHisStrength
