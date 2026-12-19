/**
 * EV-ATLAS-04 §11 — Paradise explorer. Ten Genesis-to-Revelation comparisons,
 * distinguishing explicit textual parallels from illustrative theological
 * connections. Revelation 21:23 safeguard: the city has no NEED of sun or
 * moon — their ceasing to exist is not asserted.
 */
import type { AtlasThemeExplorer } from "../../../lib/biblical-atlas/types"

const ref = (reference: string) => ({ reference, translation: "KJV" })

const PARADISE_PROVENANCE =
  "Developed for EV-ATLAS-04 §11 from the cited Scriptures (KJV) and master " +
  "manuscript chapter 09 'Paradise Lost to Paradise Restored' (sha256 " +
  "aa2a5eda30489a46…). Draft; unverified."

const paradise: AtlasThemeExplorer = {
  id: "paradise",
  title: "Paradise Lost to Paradise Restored",
  subtitle: "The beginning and the glorious consummation",
  christFocus:
    "The final vision is centred on God and the Lamb: redemption culminates not in escape from the world but in God's promised renewal.",
  progressions: [
    {
      title: "From first paradise to last",
      steps: [
        "Creation",
        "Fellowship",
        "Rebellion",
        "Exclusion",
        "Promise of the Seed",
        "Redemption accomplished",
        "Renewal promised",
        "Paradise restored",
      ],
    },
  ],
  comparisonTables: [
    {
      title: "Ten canonical parallels — Genesis and Revelation",
      classification: "theological-interpretation",
      headers: ["Parallel", "Genesis", "Revelation", "Kind"],
      rows: [
        ["1. Creation", "Heavens and earth created (Genesis 1:1; 2:1)", "New heaven and new earth (Revelation 21:1)", "Explicit textual parallel"],
        ["2. Light", "Light called forth on day one (Genesis 1:3-5)", "The city has no need of the sun or moon: 'for the glory of God did lighten it, and the Lamb is the light thereof' (Revelation 21:23; 22:5)", "Explicit textual parallel"],
        ["3. Dominion", "Dominion entrusted to humanity (Genesis 1:26-28)", "The redeemed reign for ever and ever (Revelation 22:5)", "Explicit textual parallel"],
        ["4. Tree of life", "In the midst of the garden; access guarded after the fall (Genesis 2:9; 3:22-24)", "On either side of the river; leaves for the healing of the nations; access restored (Revelation 22:2, 14)", "Explicit textual parallel"],
        ["5. River", "A river went out of Eden (Genesis 2:10)", "A pure river of water of life (Revelation 22:1)", "Explicit textual parallel"],
        ["6. Marriage", "Adam and Eve — one flesh (Genesis 2:24)", "The marriage of the Lamb and His bride (Revelation 19:7; 21:2, 9)", "Illustrative theological connection"],
        ["7. Serpent", "The serpent deceives (Genesis 3:1)", "That old serpent, the Devil, bound and finally cast into the lake of fire (Revelation 20:2, 10)", "Explicit textual parallel"],
        ["8. Curse", "The ground cursed; thorns and thistles (Genesis 3:17-18)", "There shall be no more curse (Revelation 22:3)", "Explicit textual parallel"],
        ["9. Death", "Dust thou art, and unto dust shalt thou return (Genesis 3:19)", "Death and hell cast into the lake of fire; no more death (Revelation 20:14; 21:4)", "Explicit textual parallel"],
        ["10. Divine presence", "God walks in the garden; fellowship disrupted (Genesis 3:8)", "The tabernacle of God is with men; they shall see His face (Revelation 21:3; 22:4)", "Explicit textual parallel"],
      ],
    },
  ],
  provisionSets: [],
  entries: [
    {
      id: "paradise-creation-and-new-creation",
      heading: "Creation and new creation",
      body:
        "Genesis opens with the creation of heaven and earth. Revelation closes with a new heaven and new earth. Redemption culminates not merely in escape from the world but in God's promised renewal (Revelation 21:5 — 'behold, I make all things new').",
      scriptures: [ref("Genesis 1:1"), ref("Revelation 21:1"), ref("Revelation 21:5"), ref("Romans 8:19-23")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-09-paradise-restored"],
      relatedTimelineEventIds: ["tl-02-creation", "tl-18-new-creation"],
      provenance: "Master manuscript chapter 09, section 'Creation and new creation'.",
    },
    {
      id: "paradise-light-and-life",
      heading: "Light and life",
      body:
        "Genesis 1 introduces light; Revelation 21:23 describes the city illuminated by God's glory and the Lamb. The tree of life, guarded after the fall, appears again in Revelation 22:2. The river of Eden and the river of life form a striking canonical parallel. Note the precise wording: the city 'had no need of the sun, neither of the moon, to shine in it' — this states the city's needlessness of them, not that these celestial bodies necessarily cease to exist.",
      scriptures: [ref("Genesis 1:3-5"), ref("Revelation 21:23"), ref("Revelation 22:1-2"), ref("Genesis 2:10")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-09-paradise-restored"],
      relatedTimelineEventIds: ["tl-02-creation", "tl-18-new-creation"],
      provenance: "Master manuscript chapter 09, section 'Light and life'; plate 09 caption safeguard (EV-ATLAS-02 flag).",
    },
    {
      id: "paradise-marriage-and-dominion",
      heading: "Marriage and dominion",
      body:
        "The marriage of Adam and Eve introduces human companionship; Revelation 19 celebrates the marriage of the Lamb — an illustrative theological connection, not a claim that Eden's marriage is a formal prophecy. The redeemed reign forever (Revelation 22:5), fulfilling the hope of righteous stewardship under God. (Disclaimer mirrored to the chapter module at authorial review EV-ATLAS-FINAL-002 §1 TR-13, 2026-12-19.)",
      scriptures: [ref("Genesis 2:24"), ref("Revelation 19:7"), ref("Revelation 21:2"), ref("Revelation 22:5")],
      classification: "illustrative-typology",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-09-paradise-restored"],
      relatedTimelineEventIds: ["tl-18-new-creation"],
      provenance: "Master manuscript chapter 09, section 'Marriage and dominion'.",
    },
    {
      id: "paradise-serpent-curse-death",
      heading: "Serpent, curse and death",
      body:
        "The serpent's deception, the curse and death mark the tragedy of Genesis 3. Revelation 20-22 announces the defeat of evil, the end of death and the absence of the curse. These parallels illuminate the scope of redemption.",
      scriptures: [ref("Genesis 3:1-19"), ref("Revelation 20:2"), ref("Revelation 20:10"), ref("Revelation 20:14"), ref("Revelation 22:3")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-09-paradise-restored"],
      relatedTimelineEventIds: ["tl-03-the-fall", "tl-17-return-of-christ"],
      provenance: "Master manuscript chapter 09, section 'Serpent, curse and death'.",
    },
    {
      id: "paradise-presence-restored",
      heading: "The presence restored",
      body:
        "God dwells with His people, wipes away all tears and makes all things new (Revelation 21:3-5). The final city exceeds a simple return to Eden (the atlas's interpretive comparison; warrant: Revelation 21:22 — 'And I saw no temple therein: for the Lord God Almighty and the Lamb are the temple of it'): the Lamb is central, the redeemed see God's face, and fellowship is everlasting (Revelation 22:3-4).",
      scriptures: [ref("Revelation 21:3-5"), ref("Revelation 22:3-4"), ref("Revelation 21:22")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-09-paradise-restored", "ev-atlas-06-dwelling-of-god"],
      relatedTimelineEventIds: ["tl-18-new-creation"],
      provenance: "Master manuscript chapter 09, section 'The presence restored'.",
    },
  ],
  reflection: [
    "Which parallels are explicit in the text?",
    "How does the final city exceed Eden?",
    "What hope does Revelation 21:4 offer in suffering?",
  ],
  application: [
    "Read the foundational passages in context. Identify the explicit biblical teaching and distinguish it from illustrative parallels. How does this chapter reveal Christ? What response of faith, worship or obedience does it call for?",
  ],
  qualifications: [
    "Explicit textual parallels are distinguished from illustrative theological connections in the comparison table's 'Kind' column.",
    "Revelation 21:23 states the city has no NEED of the sun or moon; it is not asserted that these celestial bodies cease to exist.",
    "The parallels are a canonical teaching framework, not a claim that every detail of Eden is a direct prediction (manuscript chapter 09).",
  ],
  relatedChapterIds: ["ev-atlas-09-paradise-restored", "ev-atlas-06-dwelling-of-god"],
  relatedTimelineEventIds: ["tl-02-creation", "tl-03-the-fall", "tl-18-new-creation"],
  editorialStatus: "draft",
  scriptureVerification: "unverified",
  provenance: PARADISE_PROVENANCE,
}

export default paradise
