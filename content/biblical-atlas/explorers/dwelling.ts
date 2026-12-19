/**
 * EV-ATLAS-04 §8 — Dwelling of God explorer.
 * Safeguards: omnipresence vs manifested/covenant presence; Solomon's Temple
 * fixed but not a permanent limitation; individual believer-temple distinct
 * from collective Church habitation.
 */
import type { AtlasThemeExplorer } from "../../../lib/biblical-atlas/types"

const ref = (reference: string) => ({ reference, translation: "KJV" })

const DWELLING_PROVENANCE =
  "Developed for EV-ATLAS-04 §8 from the cited Scriptures (KJV) and master " +
  "manuscript chapter 06 'The Dwelling of God' (sha256 aa2a5eda30489a46…). Draft; unverified."

const dwelling: AtlasThemeExplorer = {
  id: "dwelling",
  title: "The Dwelling of God",
  subtitle: "From Eden to everlasting fellowship",
  christFocus:
    "The dwelling reveals fellowship: the Word became flesh and tabernacled among us — Christ is the true meeting point of God and humanity.",
  progressions: [
    {
      title: "The dwelling progression",
      steps: [
        "Eden",
        "Patriarchal encounters",
        "Tabernacle",
        "Temple",
        "Christ",
        "Believer",
        "Church",
        "New Jerusalem",
      ],
    },
  ],
  comparisonTables: [],
  provisionSets: [],
  entries: [
    {
      id: "dwelling-omnipresence-vs-manifestation",
      heading: "Omnipresence and manifested presence",
      body:
        "God is omnipresent: 'Whither shall I go from thy spirit?' (Psalm 139:7-10). Yet Scripture also describes particular manifestations of His presence — Eden walked in, Bethel encountered, the tabernacle filled, the temple glorified, the Word made flesh. The atlas distinguishes God's omnipresence (never absent) from His manifested presence and covenant dwelling (particular, appointed, relational).",
      scriptures: [ref("Psalm 139:7-10"), ref("Jeremiah 23:24"), ref("1 Kings 8:27")],
      classification: "theological-interpretation",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-06-dwelling-of-god"],
      relatedTimelineEventIds: ["tl-02-creation"],
      provenance: "Master manuscript chapter 06, section 'Presence and fellowship'; distinction per EV-ATLAS-04 §8.",
    },
    {
      id: "dwelling-eden",
      heading: "Eden — fellowship disrupted",
      body:
        "Eden portrays fellowship disrupted by sin. The guarded entrance anticipates, as a teaching parallel, the question of access to God (Genesis 3:22-24).",
      scriptures: [ref("Genesis 2:8-17"), ref("Genesis 3:1-24")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-06-dwelling-of-god", "ev-atlas-09-paradise-restored"],
      relatedTimelineEventIds: ["tl-02-creation", "tl-03-the-fall"],
      provenance: "Master manuscript chapter 06, section 'Presence and fellowship'.",
    },
    {
      id: "dwelling-bethel",
      heading: "Bethel and the patriarchs",
      body:
        "Abraham built an altar between Bethel and Hai and called upon the name of the LORD (Genesis 12:8); Jacob encountered God at Bethel and called it the house of God (Genesis 28:10-22). Jesus' reference to angels ascending and descending upon the Son of Man (John 1:51) directs attention to Himself as the meeting point of heaven and earth. (Abraham clause added at authorial review EV-ATLAS-FINAL-002 §1 TR-09, 2026-12-19.)",
      scriptures: [ref("Genesis 28:10-22"), ref("John 1:51"), ref("Genesis 12:6-8")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-06-dwelling-of-god"],
      relatedTimelineEventIds: ["tl-07-israel-patriarchs"],
      provenance: "Master manuscript chapter 06, section 'Bethel and the patriarchs'.",
    },
    {
      id: "dwelling-tabernacle-temple",
      heading: "Tabernacle and Temple",
      body:
        "God delivered Israel to bring them to Himself (Exodus 19:4) and commanded 'let them make me a sanctuary; that I may dwell among them' (Exodus 25:8). The glory filled the tabernacle (Exodus 40:34-38) and later the temple (2 Chronicles 5:11-14). Solomon's Temple was a fixed earthly sanctuary, not an eternal building or a permanent limitation of God's presence — even Solomon acknowledged that heaven cannot contain God (1 Kings 8:27).",
      scriptures: [ref("Exodus 19:4"), ref("Exodus 25:8"), ref("Exodus 40:34-38"), ref("2 Chronicles 5:11-14"), ref("1 Kings 8:27")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-06-dwelling-of-god"],
      relatedTimelineEventIds: ["tl-08-exodus", "tl-10-david-kingdom"],
      provenance: "Master manuscript chapter 06 and plate 06 caption ('a fixed earthly sanctuary, not a permanent or eternal dwelling').",
    },
    {
      id: "dwelling-word-tabernacled",
      heading: "The Word tabernacled among us",
      body:
        "John 1:14 announces that the Word became flesh and dwelt (tabernacled) among us. Jesus identified His body as the temple (John 2:19-22). In Him dwells all the fullness of the Godhead bodily (Colossians 2:9).",
      scriptures: [ref("John 1:14"), ref("John 2:19-22"), ref("Colossians 2:9")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-06-dwelling-of-god", "ev-atlas-10-jesus-christ-the-centre"],
      relatedTimelineEventIds: ["tl-12-incarnation"],
      provenance: "Master manuscript chapter 06, section 'The Word tabernacled among us'.",
    },
    {
      id: "dwelling-spirit-and-church",
      heading: "The Spirit and the Church — individual and corporate distinguished",
      body:
        "At Pentecost the disciples were filled with the Holy Spirit (Acts 2:1-4). Two distinct truths are kept apart: the individual believer's body is a temple of the Holy Ghost (1 Corinthians 6:19-20), and the Church collectively is a habitation of God through the Spirit (Ephesians 2:19-22). This does not make believers divine by nature.",
      scriptures: [ref("Acts 2:1-4"), ref("1 Corinthians 6:19-20"), ref("Ephesians 2:19-22")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-06-dwelling-of-god"],
      relatedTimelineEventIds: ["tl-16-pentecost-church"],
      provenance: "Master manuscript chapter 06, section 'The Spirit and the Church'; EV-ATLAS-04 §8 distinction.",
    },
    {
      id: "dwelling-city-without-temple",
      heading: "The city without a temple",
      body:
        "Revelation 21:3 announces the tabernacle of God with men, and Revelation 21:22 declares that God and the Lamb are the temple of the New Jerusalem. The movement is from fellowship disrupted, through appointed sanctuary and incarnation, to indwelling and everlasting fellowship. The redeemed shall see His face (Revelation 22:4).",
      scriptures: [ref("Revelation 21:3"), ref("Revelation 21:22"), ref("Revelation 22:4")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-06-dwelling-of-god", "ev-atlas-09-paradise-restored"],
      relatedTimelineEventIds: ["tl-18-new-creation"],
      provenance: "Master manuscript chapter 06, section 'The city without a temple'.",
    },
  ],
  reflection: [
    "Why did God deliver Israel from Egypt?",
    "How does John 2 identify the true temple?",
    "What does corporate spiritual habitation mean for church life?",
  ],
  application: [
    "Read the foundational passages in context. Identify the explicit biblical teaching and distinguish it from illustrative parallels. How does this chapter reveal Christ? What response of faith, worship or obedience does it call for?",
  ],
  qualifications: [
    "God's omnipresence is distinguished from His manifested presence and covenant dwelling.",
    "Solomon's Temple was a fixed earthly sanctuary, not a permanent limitation of God's presence (1 Kings 8:27; plate 06 caption).",
    "The individual believer as temple (1 Corinthians 6:19-20) is distinct from the collective Church as God's habitation (Ephesians 2:19-22).",
    "Indwelling does not make believers divine by nature.",
  ],
  relatedChapterIds: ["ev-atlas-06-dwelling-of-god", "ev-atlas-09-paradise-restored"],
  relatedTimelineEventIds: ["tl-02-creation", "tl-08-exodus", "tl-12-incarnation", "tl-16-pentecost-church", "tl-18-new-creation"],
  editorialStatus: "draft",
  scriptureVerification: "unverified",
  provenance: DWELLING_PROVENANCE,
}

export default dwelling
