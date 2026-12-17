/**
 * EV-ATLAS-03 — Selected redemptive lineage milestones (§6, third dataset).
 *
 * Milestone order derives from the master manuscript's chapter 02 progression
 * ("Eve → Seth → Noah → Shem → Abraham → Isaac → Jacob → Judah → David →
 * Jesus Christ"; manuscript sha256 aa2a5eda…). Scripture references and
 * significance lines are newly developed editorial content from the cited
 * passages — draft, unverified. No parentage is asserted between milestones:
 * the manuscript states these "are not consecutive generations."
 *
 * MODIFIED BY AUTHORIAL REVIEW — EV-ATLAS-06R Batch 1 (David George,
 * 2026-12-17; decisions TR01-C01, TR01-C03). These are authorial-review
 * changes, NOT text imported from the master manuscript: Mary added between
 * David and Jesus Christ (Luke 1:26–35; count 10 → 11), and the Judah
 * milestone's Egypt-preservation attribution corrected (Joseph's ministry,
 * Genesis 45:4–8, distinguished from Judah's royal significance, Genesis
 * 49:10). Corresponding future corrections to the manuscript, workbook,
 * posters and presentations are recorded in editorial-reconciliation-report.md.
 */
import type { AtlasGenealogyList } from "../../../lib/biblical-atlas/types"

const MILESTONE_PROVENANCE =
  "Milestone sequence from the master manuscript chapter 02 progression " +
  "(From_Creation_to_Eternity_Revised_Master.docx, sha256 aa2a5eda30489a46…), " +
  "extended at authorial review (EV-ATLAS-06R TR01-C01, David George, " +
  "2026-12-17) with Mary between David and Jesus Christ. " +
  "Scripture references and significance notes newly developed from the cited " +
  "passages for EV-ATLAS-03. Draft; unverified."

const ref = (reference: string) => ({ reference, translation: "KJV" })

const redemptiveMilestones: AtlasGenealogyList = {
  id: "redemptive-milestones",
  title: "Selected redemptive lineage milestones",
  source: {
    kind: "manuscript",
    manuscriptFile: "From_Creation_to_Eternity_Revised_Master.docx",
    manuscriptSha256: "aa2a5eda30489a463d8803bdd743443cc57da75d1b2086f672de0d81ae12c6b2",
  },
  complete: false,
  qualifications: [
    "Selected milestones, not a complete genealogical record — the manuscript states these 'are not consecutive generations'.",
    "No parent-child relationship is asserted between milestone entries (parentId is null throughout).",
    "For the full scriptural lineages see the Matthew 1:1–17 and Luke 3:23–38 datasets.",
    "Mary is included between David and Jesus Christ by authorial-review decision (EV-ATLAS-06R TR01-C01, 2026-12-17, Luke 1:26–35); the milestone selection remains theological, not a consecutive-generations claim.",
  ],
  persons: [
    {
      id: "milestone-01-eve",
      name: "Eve",
      list: "redemptive-milestones",
      position: 1,
      segment: "redemptive-lineage",
      verse: "Genesis 3:20",
      parentId: null,
      scriptures: [ref("Genesis 3:15"), ref("Genesis 3:20")],
      significance: "Named 'the mother of all living' (Genesis 3:20); the promise of Genesis 3:15 was announced in the aftermath of the fall.",
    },
    {
      id: "milestone-02-seth",
      name: "Seth",
      list: "redemptive-milestones",
      position: 2,
      segment: "redemptive-lineage",
      verse: "Genesis 4:25",
      parentId: null,
      scriptures: [ref("Genesis 4:25")],
      significance: "Appointed seed after Abel's death (Genesis 4:25) — the manuscript's first illustration of providential preservation.",
    },
    {
      id: "milestone-03-noah",
      name: "Noah",
      list: "redemptive-milestones",
      position: 3,
      segment: "redemptive-lineage",
      verse: "Genesis 6:8",
      parentId: null,
      scriptures: [ref("Genesis 6:8"), ref("Genesis 7:1")],
      significance: "Found grace in the eyes of the LORD and was preserved through the flood (Genesis 6:8; 7:1).",
    },
    {
      id: "milestone-04-shem",
      name: "Shem",
      list: "redemptive-milestones",
      position: 4,
      segment: "redemptive-lineage",
      verse: "Genesis 10:21",
      parentId: null,
      scriptures: [ref("Genesis 10:21"), ref("Genesis 11:10-26")],
      significance: "Son of Noah; the Genesis 11 record runs from Shem to Abram.",
    },
    {
      id: "milestone-05-abraham",
      name: "Abraham",
      list: "redemptive-milestones",
      position: 5,
      segment: "redemptive-lineage",
      verse: "Genesis 12:1-3",
      parentId: null,
      scriptures: [ref("Genesis 12:1-3"), ref("Genesis 22:18"), ref("Galatians 3:16")],
      significance: "Received the promise of blessing for all nations; Paul identifies the promised Seed with Christ (Galatians 3:16).",
    },
    {
      id: "milestone-06-isaac",
      name: "Isaac",
      list: "redemptive-milestones",
      position: 6,
      segment: "redemptive-lineage",
      verse: "Genesis 21:1-2",
      parentId: null,
      scriptures: [ref("Genesis 21:1-2")],
      significance: "The son of promise born to Abraham and Sarah (Genesis 21:1-2); spared on Moriah when God provided the ram (Genesis 22:13).",
    },
    {
      id: "milestone-07-jacob",
      name: "Jacob",
      list: "redemptive-milestones",
      position: 7,
      segment: "redemptive-lineage",
      verse: "Genesis 32:28",
      parentId: null,
      scriptures: [ref("Genesis 32:28"), ref("Genesis 49:1-28")],
      significance: "Named Israel (Genesis 32:28); father of the twelve patriarchs.",
    },
    {
      id: "milestone-08-judah",
      name: "Judah",
      list: "redemptive-milestones",
      position: 8,
      segment: "redemptive-lineage",
      verse: "Genesis 49:10",
      parentId: null,
      scriptures: [ref("Genesis 29:35"), ref("Genesis 49:10"), ref("Genesis 44:18-34"), ref("Genesis 45:4-8")],
      significance: "The sceptre promise of Genesis 49:10 — Judah's royal significance in the lineage. The providential preservation of the family in Egypt was Joseph's ministry (Genesis 45:4-8), distinguished here from Judah's line; Judah's willingness to stand in Benjamin's place (Genesis 44:18-34) is offered as an optional devotional parallel. (Attribution corrected at authorial review, EV-ATLAS-06R TR01-C03, 2026-12-17.)",
    },
    {
      id: "milestone-09-david",
      name: "David",
      list: "redemptive-milestones",
      position: 9,
      segment: "redemptive-lineage",
      verse: "2 Samuel 7:12-16",
      parentId: null,
      scriptures: [ref("1 Samuel 16:12-13"), ref("2 Samuel 7:12-16"), ref("Ruth 4:17-22"), ref("Luke 1:32-33")],
      significance: "Received the covenant promise of an everlasting throne (2 Samuel 7), fulfilled in Christ's reign (Luke 1:32-33).",
    },
    {
      id: "milestone-10-mary",
      name: "Mary",
      list: "redemptive-milestones",
      position: 10,
      segment: "redemptive-lineage",
      verse: "Luke 1:26-35",
      parentId: null,
      scriptures: [ref("Luke 1:26-35"), ref("Matthew 1:16"), ref("Luke 1:46-55")],
      significance: "The virgin betrothed to Joseph, of whom Jesus was born (Matthew 1:16); the Holy Ghost shall come upon her and the power of the Highest shall overshadow her (Luke 1:35). Added between David and Jesus Christ at authorial review (EV-ATLAS-06R TR01-C01, David George, 2026-12-17).",
    },
    {
      id: "milestone-11-jesus-christ",
      name: "Jesus Christ",
      list: "redemptive-milestones",
      position: 11,
      segment: "redemptive-lineage",
      verse: "Galatians 3:16",
      parentId: null,
      scriptures: [ref("Galatians 3:16"), ref("Matthew 1:1"), ref("Luke 1:31-35")],
      significance: "The promised Seed in whom the lineage finds its centre (Galatians 3:16); conceived by the Holy Ghost and born of the virgin Mary (Luke 1:35).",
    },
  ],
  editorialStatus: "draft",
  scriptureVerification: "unverified",
  provenance: MILESTONE_PROVENANCE,
}

export default redemptiveMilestones
