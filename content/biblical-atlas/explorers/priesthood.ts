/**
 * EV-ATLAS-04 §7 — Priesthood explorer. Aaronic/Levitical priesthood versus
 * Christ's everlasting priesthood after the order of Melchizedek.
 * Safeguards: "Judahic" is not a formally named order; Hebrews 6 promise/oath
 * ≠ Hebrews 7 priestly oath; the anchor is within the heavenly veil; the
 * sacrifice is completed while the intercession continues.
 */
import type { AtlasThemeExplorer } from "../../../lib/biblical-atlas/types"

const ref = (reference: string) => ({ reference, translation: "KJV" })

const PRIESTHOOD_PROVENANCE =
  "Developed for EV-ATLAS-04 §7 from the cited Scriptures (KJV) and master " +
  "manuscript chapter 05 'The Priesthood' (sha256 aa2a5eda30489a46…). Draft; unverified."

const priesthood: AtlasThemeExplorer = {
  id: "priesthood",
  title: "The Priesthood",
  subtitle: "Aaron and the Law versus Christ after the order of Melchizedek",
  christFocus:
    "The priesthood reveals the Mediator: Christ's sacrifice is completed, yet His everlasting priesthood and intercession continue.",
  progressions: [
    {
      title: "The priestly progression",
      steps: [
        "Melchizedek — king of Salem, priest of the most high God",
        "Aaron and Levi — the appointed administration",
        "Christ — priest for ever after the order of Melchizedek",
        "Believers — a royal priesthood",
      ],
    },
  ],
  comparisonTables: [
    {
      title: "The Levitical priesthood under Aaron versus Christ's everlasting priesthood",
      classification: "explicit-scripture",
      headers: ["Facet", "Levitical priesthood (Aaron)", "Christ's priesthood"],
      rows: [
        ["Tribal lineage", "Levi, house of Aaron (Exodus 28:1; Numbers 18:1-7)", "Judah (Hebrews 7:14)"],
        ["Priestly order", "Aaronic order, by descent", "Order of Melchizedek (Psalm 110:4; Hebrews 7:17)"],
        ["Appointment", "By the law of a fleshly commandment (Hebrews 7:16)", "By divine oath (Hebrews 7:20-21)"],
        ["Divine oath", "None recorded for the Aaronic order", "'The Lord sware and will not repent' (Hebrews 7:21, citing Psalm 110:4)"],
        ["Duration", "Many priests, prevented by death from continuing (Hebrews 7:23)", "Everlasting — the power of an endless life (Hebrews 7:16, 24)"],
        ["Sacrificial ministry", "Daily, repeated offerings that could not take away sins (Hebrews 10:11)", "One offering of Himself, once for all, then seated (Hebrews 10:12-14)"],
        ["Sanctuary", "Earthly sanctuary, the pattern of things in the heavens (Hebrews 8:5; 9:1-11)", "Heaven itself, the presence of God (Hebrews 9:24)"],
        ["Access to God", "Restricted; the high priest alone, once a year (Hebrews 9:6-8)", "Boldness to enter the holiest for all believers (Hebrews 10:19-22)"],
        ["Intercession", "Priests who died; no continuing personal intercession (cf. Hebrews 7:23 — they were not suffered to continue by reason of death)", "He ever liveth to make intercession (Hebrews 7:25)"],
        ["Covenant relationship", "Ministry of the first covenant (Hebrews 8:7-9)", "Christ is the Surety of the better covenant (Hebrews 7:22); Mediator of the better covenant (Hebrews 8:6)"],
      ],
    },
  ],
  provisionSets: [],
  entries: [
    {
      id: "priesthood-melchizedek",
      heading: "Melchizedek",
      body:
        "The king of Salem and priest of the Most High God blessed Abraham, who gave him tithes (Genesis 14:18-20). Hebrews 7 interprets his titles as righteousness and peace and uses the absence of recorded genealogy to present a likeness to the Son of God. His precise identity should not be asserted beyond Scripture.",
      scriptures: [ref("Genesis 14:18-20"), ref("Hebrews 7:1-10"), ref("Psalm 110:4")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-05-priesthood"],
      relatedTimelineEventIds: [],
      provenance: "Master manuscript chapter 05, section 'Melchizedek'; the inline citation '(Genesis 14:18-20)' was added editorially — origin-label clarification per EV-ATLAS-FINAL-002 §2 (manuscript text plus recorded additions).",
    },
    {
      id: "priesthood-aaron-and-levi",
      heading: "Aaron and Levi",
      body:
        "The Aaronic priesthood belonged to the tribe of Levi, but not every Levite was an Aaronic priest. The high priest bore Israel's names on his garments (Exodus 28:9-12, 29). The earthly sanctuary and repeated offerings represented an appointed but limited administration. Moses mediated the Mosaic Covenant; Aaron served as high priest — distinct offices never merged.",
      scriptures: [ref("Exodus 28:1-12"), ref("Numbers 18:1-7"), ref("Leviticus 16:1-34")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-05-priesthood", "ev-atlas-03-covenants-of-god"],
      relatedTimelineEventIds: ["tl-09-moses-law"],
      provenance: "Master manuscript chapter 05, section 'Aaron and Levi'; the closing sentence ('Moses mediated…never merged') is a governance addition per EV-ATLAS-01 §6 item 4, not manuscript text — origin-label clarification per EV-ATLAS-FINAL-002 §2.",
    },
    {
      id: "priesthood-judah-order",
      heading: "Judah and the eternal order",
      body:
        "Jesus descended from Judah, not Levi (Hebrews 7:14). His priesthood is after the order of Melchizedek, established by divine oath and the power of an endless life. The change of priesthood entails a change of law (Hebrews 7:12). 'Judahic' describes His tribal descent — it is not the formal name of His priestly order, and the atlas never presents it as one. In Him the royal and priestly offices are united: 'he shall sit and rule upon his throne; and he shall be a priest upon his throne' (Zechariah 6:13) — King of righteousness and King of peace, yet priest of the most high God, after the likeness of Melchizedek (Genesis 14:18; Hebrews 7:1-3), the enthroned Lord at God's right hand who is also the everlasting Priest (Psalm 110:1, 4). (Strengthened at authorial review EV-ATLAS-FINAL-002 §1 TR-06, 2026-12-19.)",
      scriptures: [ref("Hebrews 7:11-17"), ref("Psalm 110:4")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-05-priesthood"],
      relatedTimelineEventIds: ["tl-15-ascension-priesthood"],
      provenance: "Master manuscript chapter 05, section 'Judah and the eternal order'; EV-ATLAS-04 §7 safeguard clause; King-and-Priest union sentences (Zechariah 6:13; Genesis 14:18; Psalm 110:1, 4) added at authorial review EV-ATLAS-FINAL-002 §1 TR-06 — manuscript text plus recorded additions (§2 origin-label clarification).",
    },
    {
      id: "priesthood-two-oaths",
      heading: "Two oaths distinguished — Hebrews 6 and Hebrews 7",
      body:
        "Hebrews 6:13-18 concerns God's promise and oath to Abraham — two immutable things giving strong consolation to those who flee for refuge; the oath itself was sworn by the Lord in Genesis 22:16-18 ('By myself have I sworn'). Hebrews 7:20-22 concerns the priestly appointment oath: 'The Lord sware and will not repent, Thou art a priest for ever after the order of Melchisedec.' (Hebrews 7:21's quotation-form; Psalm 110:4 in its own KJV wording reads 'The LORD hath sworn, and will not repent'.) These related passages should not be confused: the Abrahamic oath grounds the anchor of hope; the priestly oath grounds Christ's unchangeable priesthood: Christ is the Surety of the better covenant (Hebrews 7:22). (Refined at authorial review EV-ATLAS-FINAL-002 §1 TR-07, 2026-12-19; shared Hebrews 7:22 wording corrected at final reconciliation, 2026-12-20.)",
      scriptures: [ref("Hebrews 6:13-20"), ref("Hebrews 7:20-22"), ref("Psalm 110:4"), ref("Genesis 22:16-18")],
      classification: "theological-interpretation",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-05-priesthood", "ev-atlas-03-covenants-of-god"],
      relatedTimelineEventIds: ["tl-06-abraham-promise"],
      provenance: "Master manuscript chapter 03 extended study ('These related passages should not be confused') and chapter 05; EV-ATLAS-04 §7 distinction.",
    },
    {
      id: "priesthood-within-the-veil",
      heading: "Within the veil — the anchor of the soul",
      body:
        "Christ entered heaven itself to appear in God's presence for us (Hebrews 9:24). The anchor of the soul belongs within the heavenly veil — 'which hope we have as an anchor of the soul, both sure and stedfast, and which entereth into that within the veil; whither the forerunner is for us entered, even Jesus, made an high priest for ever after the order of Melchisedec' (Hebrews 6:19-20) — not in the sea of human distress. The teaching diagram above places the anchor inside the veil; the visual is symbolic. (Quotation completed at authorial review EV-ATLAS-FINAL-002 §1 TR-08, 2026-12-19.)",
      scriptures: [ref("Hebrews 6:18-20"), ref("Hebrews 9:24"), ref("Leviticus 16:2"), ref("Leviticus 16:12-15")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-05-priesthood"],
      relatedTimelineEventIds: ["tl-15-ascension-priesthood"],
      provenance: "Master manuscript chapter 05, section 'Within the veil'; EV-ATLAS-01 §6 item 6; plate 05 caption ('the visual is symbolic').",
    },
    {
      id: "priesthood-finished-continuing",
      heading: "Finished sacrifice, continuing ministry",
      body:
        "The former priests stood daily offering sacrifices. Christ offered one sacrifice for sins and sat down (Hebrews 10:11-14). His sacrifice is not repeated, yet He ever lives to intercede (Hebrews 7:25). His continuing intercession is not another sacrifice. Believers approach the throne of grace for mercy and help because their High Priest is merciful and faithful (Hebrews 4:14-16).",
      scriptures: [ref("Hebrews 10:11-14"), ref("Hebrews 7:23-28"), ref("Hebrews 4:14-16")],
      classification: "explicit-scripture",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-05-priesthood", "ev-atlas-04-the-blood"],
      relatedTimelineEventIds: ["tl-14-cross-resurrection", "tl-15-ascension-priesthood"],
      provenance: "Master manuscript chapter 05, section 'Finished sacrifice, continuing ministry'; EV-ATLAS-01 §6 item 10.",
    },
    {
      id: "priesthood-royal-priesthood",
      heading: "A royal priesthood",
      body:
        "Believers offer spiritual sacrifices through Jesus Christ (1 Peter 2:5, 9). Worship, thanksgiving, generosity and obedient service are responses to redemption, not payments for forgiveness.",
      scriptures: [ref("1 Peter 2:5"), ref("1 Peter 2:9"), ref("Hebrews 13:15-16")],
      classification: "practical-application",
      origin: "manuscript",
      relatedChapterIds: ["ev-atlas-05-priesthood", "ev-atlas-06-dwelling-of-god"],
      relatedTimelineEventIds: ["tl-16-pentecost-church"],
      provenance: "Master manuscript chapter 05, section 'A royal priesthood'.",
    },
  ],
  reflection: [
    "Why is Judah significant?",
    "How does the priestly oath differ from Abraham's oath?",
    "Why does continuing intercession not imply repeated sacrifice?",
  ],
  application: [
    "Read the foundational passages in context. Identify the explicit biblical teaching and distinguish it from illustrative parallels. How does this chapter reveal Christ? What response of faith, worship or obedience does it call for?",
  ],
  qualifications: [
    "Christ is from Judah by descent; His priestly order is Melchizedek. 'Judahic' is never presented as a formally named biblical priestly order.",
    "The promise and oath of Hebrews 6 (Abraham, strong consolation) are distinct from the priestly appointment oath of Hebrews 7 (Psalm 110:4).",
    "The anchor of the soul enters within the heavenly veil (Hebrews 6:19-20) — diagrams must depict the anchor inside the veil, and the visual is symbolic.",
    "Christ's sacrifice is completed; His everlasting priesthood and intercession continue. Continuing intercession is not repeated sacrifice.",
    "Moses mediated the Mosaic Covenant; Aaron served as high priest — the offices are never merged.",
  ],
  relatedChapterIds: ["ev-atlas-05-priesthood", "ev-atlas-03-covenants-of-god", "ev-atlas-10-jesus-christ-the-centre"],
  relatedTimelineEventIds: ["tl-09-moses-law", "tl-15-ascension-priesthood"],
  editorialStatus: "draft",
  scriptureVerification: "unverified",
  provenance: PRIESTHOOD_PROVENANCE,
}

export default priesthood
