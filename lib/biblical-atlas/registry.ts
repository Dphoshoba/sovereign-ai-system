/**
 * EV-ATLAS-01 — Canonical chapter registry for the Biblical Atlas.
 *
 * Version-controlled source of truth for the ten chapters of
 * "From Creation to Eternity". Teaching content is deliberately absent:
 * it is imported from the authoritative master manuscript in EV-ATLAS-02.
 * Nothing here invents manuscript content.
 */

import type { AtlasChapter, AtlasResource } from "./types"

export const ATLAS_PROGRAMME = "Echoes & Visions Interactive Biblical Atlas"
export const ATLAS_COLLECTION = "From Creation to Eternity"
export const ATLAS_CONTENT_VERSION = "0.1.0"
export const ATLAS_DEFAULT_TRANSLATION = "KJV"

const FOUNDATION_PROVENANCE =
  "EV-ATLAS-01 foundation registry (metadata only). Teaching content awaits " +
  "master manuscript import in EV-ATLAS-02; no manuscript content is invented here."

function draftChapter(
  sequence: number,
  slug: string,
  title: string,
): AtlasChapter {
  return {
    id: `ev-atlas-${String(sequence).padStart(2, "0")}-${slug}`,
    slug,
    sequence,
    title,
    subtitle: null,
    teachingSummary: null,
    foundationalScriptures: [],
    teachingSections: [],
    timeline: [],
    comparisonTables: [],
    illustrations: [],
    discussionQuestions: [],
    practicalApplications: [],
    relatedChapterIds: [],
    resources: [],
    review: {
      editorial: { status: "draft", approvedBy: null, approvedAt: null, note: null },
      scripture: { status: "unverified", verifiedBy: null, verifiedAt: null },
      artwork: { status: "unverified", verifiedBy: null, verifiedAt: null },
    },
    contentVersion: ATLAS_CONTENT_VERSION,
    provenance: FOUNDATION_PROVENANCE,
  }
}

/** The ten canonical chapters, in order (EV-ATLAS-01 §4). */
export const ATLAS_CHAPTERS: readonly AtlasChapter[] = [
  draftChapter(1, "master-timeline", "The Master Timeline"),
  draftChapter(2, "promised-seed", "The Promised Seed"),
  draftChapter(3, "covenants-of-god", "The Covenants of God"),
  draftChapter(4, "the-blood", "The Blood"),
  draftChapter(5, "priesthood", "The Priesthood"),
  draftChapter(6, "dwelling-of-god", "The Dwelling of God"),
  draftChapter(7, "salvation", "Salvation"),
  draftChapter(8, "kingdom-of-god", "The Kingdom of God"),
  draftChapter(9, "paradise-restored", "Paradise Lost to Paradise Restored"),
  draftChapter(10, "jesus-christ-the-centre", "Jesus Christ — The Centre"),
]

/**
 * Programme-level resource manifest. Every entry is explicitly unavailable
 * until EV-ATLAS-02 supplies real files — broken links are never rendered.
 */
export const ATLAS_RESOURCE_MANIFEST: readonly AtlasResource[] = [
  {
    id: "atlas-master-map",
    title: "Master timeline poster (download)",
    kind: "printable",
    href: null,
    status: "unavailable",
    note: "Awaiting artwork and EV-ATLAS-02 content import.",
  },
  {
    id: "atlas-study-guide",
    title: "Chapter study guide (download)",
    kind: "document",
    href: null,
    status: "unavailable",
    note: "Awaiting master manuscript import in EV-ATLAS-02.",
  },
  {
    id: "atlas-scripture-index",
    title: "Scripture index (KJV)",
    kind: "reference",
    href: null,
    status: "unavailable",
    note: "Generated once chapter scriptures are imported and verified.",
  },
]

export function getChapterBySlug(slug: string): AtlasChapter | undefined {
  return ATLAS_CHAPTERS.find((chapter) => chapter.slug === slug)
}

export function getChapterById(id: string): AtlasChapter | undefined {
  return ATLAS_CHAPTERS.find((chapter) => chapter.id === id)
}

export function getAdjacentChapters(slug: string): {
  previous: AtlasChapter | undefined
  next: AtlasChapter | undefined
} {
  const chapter = getChapterBySlug(slug)
  if (!chapter) return { previous: undefined, next: undefined }
  return {
    previous: ATLAS_CHAPTERS.find((c) => c.sequence === chapter.sequence - 1),
    next: ATLAS_CHAPTERS.find((c) => c.sequence === chapter.sequence + 1),
  }
}
