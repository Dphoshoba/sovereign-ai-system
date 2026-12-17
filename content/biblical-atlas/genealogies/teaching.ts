/**
 * EV-ATLAS-06R — comparative teaching sections for the genealogy explorer's
 * Comparison view (authorial-review corrections TR02-C01 and TR02-C04,
 * David George, 2026-12-17). Newly developed at authorial review — NOT text
 * imported from the master manuscript. Both sections are classified
 * theological synthesis (theological-interpretation); they distinguish
 * interpretation from the explicit text and assert no genetic mechanism.
 * Draft; unverified.
 */
import type { AtlasTeachingEntry } from "../../../lib/biblical-atlas/types"

const ref = (reference: string) => ({ reference, translation: "KJV" })

const AUTHORIAL_PROVENANCE =
  "Authorial-review teaching added at EV-ATLAS-06R Batch 1 (David George, " +
  "2026-12-17). Newly developed; draft, unverified."

export const GENEALOGY_COMPARISON_TEACHING: AtlasTeachingEntry[] = [
  {
    id: "genealogy-distinct-emphases",
    heading: "Distinct theological emphases — royal covenant and universal humanity",
    body:
      "Matthew opens 'The book of the generation of Jesus Christ, the son of David, the son of Abraham' (Matthew 1:1): a royal and covenant emphasis — the Messiah of Israel, heir of David's throne (2 Samuel 7:12–16) and of the Abrahamic blessing to the nations (Genesis 22:18), presented in the covenantal structure of three sets of fourteen. Luke traces the lineage past Abraham to 'Adam, which was the son of God' (Luke 3:38): an emphasis on Christ's relationship to all humanity — the Saviour of every people. Luke's Gospel records the announcement of the Saviour's birth to shepherds (Luke 2:8–14), Simeon's declaration that He would be a light to lighten the Gentiles (Luke 2:25–32), and Christ's ministry extending beyond the boundaries of Israel (Luke 17:11–19). These emphases are theological synthesis drawn from the two accounts; neither evangelist states a comparative programme explicitly, and the synthesis asserts no harmonised genetic reconstruction. (Wording refined at authorial review EV-ATLAS-06R TR02-F01.)",
    scriptures: [ref("Matthew 1:1"), ref("Matthew 1:17"), ref("Luke 3:23-38"), ref("2 Samuel 7:12-16"), ref("Genesis 22:18"), ref("Luke 2:8-14"), ref("Luke 2:25-32"), ref("Luke 17:11-19")],
    classification: "theological-interpretation",
    origin: "newly-developed",
    relatedChapterIds: ["ev-atlas-02-promised-seed", "ev-atlas-10-jesus-christ-the-centre"],
    relatedTimelineEventIds: [],
    provenance: AUTHORIAL_PROVENANCE + " Directive TR02-C01.",
  },
  {
    id: "genealogy-first-last-adam",
    heading: "The First Adam and the Last Adam",
    body:
      "Luke sets the genealogy immediately after the baptism of Jesus: the Holy Ghost descended in a bodily shape like a dove, and the Father declared, 'Thou art my beloved Son; in thee I am well pleased' (Luke 3:21–22). The list then runs back to 'Adam, which was the son of God' (Luke 3:38). Adam's sonship was created — he was made by God; Christ's sonship is eternal and divine — the only begotten of the Father (John 1:14; 1:1–2), declared with power by the resurrection (Romans 1:4). As by one man sin entered and death by sin, so by the obedience of one shall many be made righteous (Romans 5:12–21): the first Adam a living soul, the last Adam a quickening spirit; the first man of the earth, earthy — the second man is the Lord from heaven (1 Corinthians 15:45–49). The created sonship of Adam and the eternal divine sonship of Christ are never equated.",
    scriptures: [ref("Luke 3:21-38"), ref("Romans 5:12-21"), ref("1 Corinthians 15:45-49"), ref("John 1:1-14"), ref("Romans 1:4")],
    classification: "theological-interpretation",
    origin: "newly-developed",
    relatedChapterIds: ["ev-atlas-02-promised-seed", "ev-atlas-10-jesus-christ-the-centre"],
    relatedTimelineEventIds: [],
    provenance: AUTHORIAL_PROVENANCE + " Directive TR02-C04.",
  },
]

export default GENEALOGY_COMPARISON_TEACHING
