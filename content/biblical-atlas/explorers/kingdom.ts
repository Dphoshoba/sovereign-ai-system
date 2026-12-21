/**
 * EV-ATLAS-04 §10 — Kingdom explorer.
 * Safeguards: sovereignty never lost; no explicit legal transfer of the earth
 * to Satan; present realities distinguished from future consummation;
 * Revelation 20 interpretations identified as differing, never asserted.
 */
import type { AtlasThemeExplorer } from "../../../lib/biblical-atlas/types"

const ref = (reference: string) => ({ reference, translation: "KJV" })

const KINGDOM_PROVENANCE =
  "Developed for EV-ATLAS-04 §10 from the cited Scriptures (KJV) and master " +
  "manuscript chapter 08 'The Kingdom' (sha256 aa2a5eda30489a46…). Draft; unverified."

const kingdom: AtlasThemeExplorer = {
  id: "kingdom",
  title: "The Kingdom of God",
  subtitle: "From entrusted dominion to everlasting reign",
  christFocus:
    "The kingdom reveals the reign: God's sovereignty was never lost, and the Davidic throne finds its everlasting fulfilment in Jesus Christ.",
  progressions: [
    {
      title: "The kingdom progression",
      steps: [
        "God's eternal sovereignty",
        "Humanity's delegated dominion",
        "The Fall",
        "Patriarchal promises",
        "Israel",
        "Davidic kingdom",
        "Prophetic expectation",
        "Christ's earthly ministry",
        "Resurrection and enthronement",
        "Present kingdom realities",
        "Future consummation",
      ],
    },
  ],
  comparisonTables: [
    {
      title: "Present kingdom realities and future consummation — distinguished",
      classification: "theological-interpretation",
      headers: ["Aspect", "Already — present reality", "Not yet — future consummation"],
      rows: [
        ["The kingdom", "At hand in Christ's ministry; arrived by the Spirit's power (Matthew 12:28)", "Delivered up to the Father when every enemy is subdued (1 Corinthians 15:24-28)"],
        ["Believers", "Translated into the kingdom of the beloved Son (Colossians 1:13)", "Reigning with Christ in the renewed creation (Revelation 22:5)"],
        ["Prayer", "'Thy kingdom come' prayed daily (Matthew 6:10)", "The kingdoms of this world become the kingdoms of the Lord (Revelation 11:15)"],
        ["Evil and death", "Christ's authority over demons demonstrated (Matthew 12:28)", "Death, the last enemy, destroyed (1 Corinthians 15:26; Revelation 20:14)"],
      ],
    },
  ],
  provisionSets: [],
  entries: [
    {
      id: "kingdom-sovereignty-and-stewardship",
      heading: "Sovereignty and stewardship",
      body:
        "God's sovereignty was never lost: 'The LORD hath prepared his throne in the heavens; and his kingdom ruleth over all' (Psalm 103:19). Adam received delegated dominion and responsibility (Genesis 1:26-28). The fall corrupted humanity's exercise of that stewardship. Scripture describes Satan's limited influence, but does not explicitly teach that Adam legally transferred ownership of the earth to him.",
      scriptures: [ref("Psalm 103:19"), ref("Genesis 1:26-28"), ref("Luke 4:5-6"), ref("Job 1:12")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god"],
      relatedTimelineEventIds: ["tl-01-eternal-purpose", "tl-03-the-fall"],
      provenance: "Master manuscript chapter 08, section 'Sovereignty and stewardship'; EV-ATLAS-01 §6 item 7.",
    },
    {
      id: "kingdom-royal-promise",
      heading: "The royal promise",
      body:
        "Melchizedek unites kingship and priesthood in the biblical pattern (Genesis 14:18). Abraham received promises involving kings (Genesis 17:6, 16); Israel was called a kingdom of priests (Exodus 19:6). David's covenant establishes the hope of an everlasting throne, fulfilled in Christ (2 Samuel 7:12-16; Luke 1:32-33).",
      scriptures: [ref("Genesis 14:18"), ref("Genesis 17:6"), ref("Genesis 17:16"), ref("Exodus 19:6"), ref("2 Samuel 7:12-16"), ref("Luke 1:32-33")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god", "ev-atlas-03-covenants-of-god", "ev-atlas-05-priesthood"],
      relatedTimelineEventIds: ["tl-06-abraham-promise", "tl-10-david-kingdom"],
      provenance: "Master manuscript chapter 08, section 'The royal promise'.",
    },
    {
      id: "kingdom-revealed",
      heading: "The kingdom revealed",
      body:
        "Jesus proclaimed the kingdom and demonstrated its authority through teaching, healing, deliverance and forgiveness. Matthew 12:28 identifies His casting out demons by the Spirit as evidence of the kingdom's arrival. His kingdom is not derived from this world (John 18:36).",
      scriptures: [ref("Matthew 4:17"), ref("Matthew 12:28"), ref("Luke 4:18-21"), ref("John 18:36")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god"],
      relatedTimelineEventIds: ["tl-13-earthly-ministry"],
      provenance: "Master manuscript chapter 08, section 'The kingdom revealed'.",
    },
    {
      id: "kingdom-enthroned-christ",
      heading: "The enthroned Christ",
      body:
        "The resurrection and ascension reveal Jesus as exalted Lord (Acts 2:29-36). All authority belongs to Him (Matthew 28:18). Believers already belong to His kingdom, yet pray for its fullness to come (Matthew 6:10; Colossians 1:13).",
      scriptures: [ref("Acts 2:29-36"), ref("Matthew 28:18"), ref("Matthew 6:10"), ref("Colossians 1:13")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god", "ev-atlas-10-jesus-christ-the-centre"],
      relatedTimelineEventIds: ["tl-14-cross-resurrection", "tl-15-ascension-priesthood"],
      provenance: "Master manuscript chapter 08, section 'The enthroned Christ'.",
    },
    {
      id: "kingdom-consummation",
      heading: "The coming consummation — and disputed sequences",
      body:
        "Christ will return, evil will be judged and death will be defeated (1 Corinthians 15:24-28; Revelation 19-22). Christian traditions differ on the sequence of the millennium: Revelation 20's thousand years is read variously (for example, as a future earthly reign, as the present church age, or as a symbolic number of completeness), and these positions are identified here as interpretations in disagreement — none is presented as universally established. The central certainty is Christ's everlasting reign and the final victory of God.",
      scriptures: [ref("1 Corinthians 15:24-28"), ref("Revelation 19:11-16"), ref("Revelation 20:1-6"), ref("Revelation 21:1-8")],
      classification: "theological-interpretation",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god", "ev-atlas-09-paradise-restored"],
      relatedTimelineEventIds: ["tl-18-return-of-christ", "tl-19-new-creation"],
      provenance: "Master manuscript chapter 08, section 'The coming consummation'; the enumeration of differing millennial interpretations is an editorial expansion (EV-ATLAS-04 §10), not manuscript text — origin label clarified at authorial review EV-ATLAS-FINAL-002 §1 TR-12 / §2, 2026-12-19.",
    },
    {
      id: "kingdom-living",
      heading: "Kingdom living",
      body:
        "Righteousness, peace and joy in the Holy Ghost characterise the kingdom (Romans 14:17). Kingdom citizenship calls for faithful stewardship, mercy, holiness and witness, not a guarantee of earthly prosperity or partisan power.",
      scriptures: [ref("Romans 14:17"), ref("Matthew 5:3-12"), ref("Matthew 6:33")],
      classification: "practical-application",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-08-kingdom-of-god"],
      relatedTimelineEventIds: ["tl-16-pentecost-church"],
      provenance: "Master manuscript chapter 08, section 'Kingdom living'.",
    },
  ],
  reflection: [
    "What is the difference between divine sovereignty and delegated dominion?",
    "How is the kingdom present now?",
    "What remains future?",
  ],
  application: [
    "Read the foundational passages in context. Identify the explicit biblical teaching and distinguish it from illustrative parallels. How does this chapter reveal Christ? What response of faith, worship or obedience does it call for?",
  ],
  qualifications: [
    "God's sovereignty was never lost; the fall affected humanity's exercise of delegated dominion.",
    "Scripture does not explicitly teach a legal transfer of God's ownership of the earth to Satan; language of 'yielded authority' is interpretive (plate 08 caption).",
    "Present kingdom realities are distinguished from future consummation.",
    "Revelation 20 millennial positions differ among Christian traditions; they are identified as interpretations and none is presented as universally established.",
  ],
  relatedChapterIds: ["ev-atlas-08-kingdom-of-god", "ev-atlas-03-covenants-of-god"],
  relatedTimelineEventIds: ["tl-10-david-kingdom", "tl-13-earthly-ministry", "tl-18-return-of-christ"],
  editorialStatus: "draft",
  scriptureVerification: "unverified",
  provenance: KINGDOM_PROVENANCE,
}

export default kingdom
