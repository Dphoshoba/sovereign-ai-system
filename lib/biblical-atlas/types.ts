/**
 * EV-ATLAS-01 — Typed content model for the Echoes & Visions Interactive
 * Biblical Atlas ("From Creation to Eternity").
 *
 * All atlas chapters begin in draft. Public availability is decided solely by
 * lib/biblical-atlas/publication-guard.ts (fail-closed).
 */

/** Explicit Scripture / artwork verification states. Absence is never "verified". */
export type AtlasVerificationStatus =
  | "unverified"
  | "verified"
  | "not-applicable"
  | "failed"

export type AtlasEditorialStatus = "draft" | "in-review" | "approved" | "rejected"

export type ScriptureReferenceData = {
  /** e.g. "Genesis 22:13" or "Hebrews 6:19-20" — book, chapter, verse/range. */
  reference: string
  /** Translation identity, e.g. "KJV". Recorded per reference (EV-BIBLE-AUTHORITY-001 §3). */
  translation: string
}

export type AtlasTeachingSection = {
  heading: string
  body: string
  /** "Further reading" references attached to extended-study sections. */
  furtherReading?: ScriptureReferenceData[]
}

export type AtlasTimelineEntry = {
  label: string
  /** Human-readable period, e.g. "c. 2000 BC" — no invented precision. */
  period: string
  description?: string
}

export type AtlasComparisonTable = {
  title: string
  headers: string[]
  rows: string[][]
}

export type AtlasIllustration = {
  /** For unverified plates this is the authenticated route, never a public URL. */
  src: string
  /** Mandatory alternative text for meaningful illustrations (WCAG). */
  alt: string
  /** Plate identifier from the manuscript, e.g. "Atlas plate 05". */
  plate?: string
  /** Full manuscript caption, including editorial qualifications. */
  caption?: string
  /**
   * EV-ATLAS-02 §6: importing artwork never implies verification.
   * Public exposure requires "verified" or "approved".
   */
  artworkState: AtlasArtworkState
}

/** Explicit artwork lifecycle states (EV-ATLAS-02 §6). */
export type AtlasArtworkState =
  | "unavailable"
  | "imported"
  | "pending-review"
  | "corrections-required"
  | "verified"
  | "approved"

export type AtlasProgression = {
  title: string
  /** Ordered milestones, e.g. ["Creation", "Fall", "Promise", …]. */
  steps: string[]
}

export type AtlasExternalResource = {
  title: string
  href: string
}

export type AtlasResourceStatus = "available" | "unavailable"

export type AtlasResource = {
  id: string
  title: string
  kind: string
  /** Must be null while status is "unavailable" — broken links are never rendered. */
  href: string | null
  status: AtlasResourceStatus
  /** Required when unavailable: says when/why (e.g. "Awaiting EV-ATLAS-02 import"). */
  note?: string
}

/** Human editorial review — identity and timestamp are mandatory for approval. */
export type AtlasEditorialReview = {
  status: AtlasEditorialStatus
  approvedBy: string | null
  approvedAt: string | null
  note: string | null
}

export type AtlasVerificationRecord = {
  status: AtlasVerificationStatus
  verifiedBy: string | null
  verifiedAt: string | null
}

export type AtlasChapterReview = {
  editorial: AtlasEditorialReview
  scripture: AtlasVerificationRecord
  artwork: AtlasVerificationRecord
}

export type AtlasChapter = {
  /** Stable unique identifier, e.g. "ev-atlas-01-master-timeline". */
  id: string
  /** URL slug, e.g. "master-timeline". */
  slug: string
  /** 1-based chapter sequence. */
  sequence: number
  title: string
  subtitle: string | null
  /** Null until the master manuscript is imported — never invented. */
  teachingSummary: string | null
  foundationalScriptures: ScriptureReferenceData[]
  teachingSections: AtlasTeachingSection[]
  /** Arrow progressions from the manuscript (milestone sequences, not dated chronology). */
  progressions: AtlasProgression[]
  timeline: AtlasTimelineEntry[]
  comparisonTables: AtlasComparisonTable[]
  illustrations: AtlasIllustration[]
  discussionQuestions: string[]
  practicalApplications: string[]
  /**
   * Discrete key-theological-truths lists, when editorial supplies them.
   * The master manuscript contains none; never derived automatically.
   */
  keyTruths?: string[]
  /** Must reference ids of chapters present in the registry. */
  relatedChapterIds: string[]
  resources: AtlasResource[]
  /** Real external links from the manuscript (e.g. BibleGateway). Always available. */
  externalResources: AtlasExternalResource[]
  review: AtlasChapterReview
  /** Semver of this chapter record, e.g. "0.1.0". */
  contentVersion: string
  /** Where the content came from / who owns it. */
  provenance: string
}

/**
 * Content imported from the master manuscript for one chapter
 * (content/biblical-atlas/chapters/<slug>.ts). Review state, versioning and
 * provenance stay in the registry; content files carry manuscript text only.
 */
export type AtlasChapterContent = {
  slug: string
  subtitle: string | null
  teachingSummary: string | null
  foundationalScriptures: ScriptureReferenceData[]
  teachingSections: AtlasTeachingSection[]
  progressions: AtlasProgression[]
  illustrations: AtlasIllustration[]
  discussionQuestions: string[]
  practicalApplications: string[]
  externalResources: AtlasExternalResource[]
}

export type AtlasArtworkAsset = {
  file: string
  sha256: string
  bytes: number
}

/** Front matter, epilogue and back matter of the master manuscript. */
export type AtlasFrontMatter = {
  titleLine: string
  subtitleLine: string
  seriesLine: string
  dedication: string[]
  editorialNote: string
  frontArtwork: { file: string; caption: string; artworkState: AtlasArtworkState }[]
  epilogue: string[]
  scriptureIndex: string[]
  acceptanceChecklist: string[]
}

/** Source provenance recorded at import time (EV-ATLAS-02 §3). */
export type AtlasSources = {
  primary: {
    file: string
    sha256: string
    bytes: number
    extractedAt: string
  }
  chapterWordCounts: Record<string, number>
  artwork: AtlasArtworkAsset[]
  supportingSourcesPresent: { file: string; sha256: string; bytes: number }[]
}
