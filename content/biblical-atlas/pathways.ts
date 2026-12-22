import type { ScriptureReferenceData } from "../../lib/biblical-atlas/types"

/**
 * M11-02 study pathways — curated reading orders over the EXISTING approved
 * surfaces (no new teaching content). Every item points at a real chapter
 * slug, explorer id or explorer route; integrity is pinned by
 * tests/biblical-atlas/m11-public-learn.test.tsx.
 *
 * Progress tracking is client-side (localStorage) — the free tier requires no
 * account. Discussion prompts are quoted/derived from the chapters' own
 * discussionQuestions at render time, never duplicated here.
 */

export type PathwayItemKind = "chapter" | "explorer" | "timeline" | "genealogies" | "covenants" | "gallery"

export type PathwayItem = {
  /** Stable id; also the localStorage progress key (with pathway id prefix). */
  id: string
  kind: PathwayItemKind
  title: string
  /** Learn-tree href. */
  href: string
  /** Optional focus reference shown beside the item (KJV identity preserved). */
  scriptureFocus?: ScriptureReferenceData
}

export type StudyPathway = {
  id: string
  title: string
  description: string
  audience: string
  items: readonly PathwayItem[]
}

const ch = (slug: string, sequence: number, title: string): PathwayItem => ({
  id: `ch-${slug}`,
  kind: "chapter",
  title: `Chapter ${String(sequence).padStart(2, "0")} · ${title}`,
  href: `/learn/${slug}`,
})

export const STUDY_PATHWAYS: readonly StudyPathway[] = [
  {
    id: "full-journey",
    title: "From Creation to Eternity — the full journey",
    description:
      "Read the ten teaching chapters in canonical order — the complete redemptive arc from the eternal purpose to the new creation.",
    audience: "Individual believers and first-time readers",
    items: [
      ch("master-timeline", 1, "The Master Timeline"),
      ch("promised-seed", 2, "The Promised Seed"),
      ch("covenants-of-god", 3, "The Covenants of God"),
      ch("the-blood", 4, "The Blood"),
      ch("priesthood", 5, "The Priesthood"),
      ch("dwelling-of-god", 6, "The Dwelling of God"),
      ch("salvation", 7, "Salvation"),
      ch("kingdom-of-god", 8, "The Kingdom of God"),
      ch("paradise-restored", 9, "Paradise Lost to Paradise Restored"),
      ch("jesus-christ-the-centre", 10, "Jesus Christ — The Centre"),
    ],
  },
  {
    id: "themes-deep-dive",
    title: "The seven threads — thematic deep dive",
    description:
      "Follow the theological explorers: each theme traced through Scripture with the epilogue, The Rod of His Strength and the Ark of Salvation, as the concluding synthesis.",
    audience: "Study groups and Bible teachers",
    items: [
      { id: "ex-blood", kind: "explorer", title: "Explorer · The Blood", href: "/learn/explore/blood" },
      { id: "ex-priesthood", kind: "explorer", title: "Explorer · The Priesthood", href: "/learn/explore/priesthood" },
      { id: "ex-dwelling", kind: "explorer", title: "Explorer · The Dwelling of God", href: "/learn/explore/dwelling" },
      { id: "ex-salvation", kind: "explorer", title: "Explorer · Salvation", href: "/learn/explore/salvation" },
      { id: "ex-kingdom", kind: "explorer", title: "Explorer · The Kingdom of God", href: "/learn/explore/kingdom" },
      { id: "ex-paradise", kind: "explorer", title: "Explorer · Paradise Lost to Paradise Restored", href: "/learn/explore/paradise" },
      { id: "ex-rod", kind: "explorer", title: "Epilogue · The Rod of His Strength and the Ark of Salvation", href: "/learn/explore/rod-of-his-strength" },
    ],
  },
  {
    id: "covenant-structure",
    title: "Covenants, genealogies and the master timeline",
    description:
      "The structural backbone of the atlas: the five covenants compared facet by facet, the genealogies of the Promised Seed, and the nineteen-movement master timeline.",
    audience: "Bible college and school teachers",
    items: [
      { id: "st-covenants", kind: "covenants", title: "The Covenants of God", href: "/learn/covenants" },
      { id: "st-genealogies", kind: "genealogies", title: "Genealogies — Matthew and Luke", href: "/learn/genealogies" },
      { id: "st-timeline", kind: "timeline", title: "The Master Timeline (19 movements)", href: "/learn/timeline" },
      { id: "st-gallery", kind: "gallery", title: "Illustrated plate gallery", href: "/learn/gallery" },
    ],
  },
]

export const PATHWAY_PROGRESS_KEY = "ev-learn…s-v1"
