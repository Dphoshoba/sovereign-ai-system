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
  src: string
  /** Mandatory alternative text for meaningful illustrations (WCAG). */
  alt: string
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
  timeline: AtlasTimelineEntry[]
  comparisonTables: AtlasComparisonTable[]
  illustrations: AtlasIllustration[]
  discussionQuestions: string[]
  practicalApplications: string[]
  /** Must reference ids of chapters present in the registry. */
  relatedChapterIds: string[]
  resources: AtlasResource[]
  review: AtlasChapterReview
  /** Semver of this chapter record, e.g. "0.1.0". */
  contentVersion: string
  /** Where the content came from / who owns it. */
  provenance: string
}
