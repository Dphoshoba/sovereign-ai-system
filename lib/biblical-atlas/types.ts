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
  /** Optional classification badge for the whole table (EV-ATLAS-04 §12). */
  classification?: ContentClassification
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

/* ------------------------------------------------------------------ */
/* EV-ATLAS-03 — Timeline and genealogy explorers                      */
/* ------------------------------------------------------------------ */

export type GenealogyListId = "matthew-1" | "luke-3" | "redemptive-milestones"

export type AtlasGenealogySource = {
  kind: "scripture-fetch" | "manuscript"
  /** e.g. "Matthew 1:1-17" */
  reference?: string
  translation?: string
  url?: string
  retrievedAt?: string
  sha256?: string
  /** For manuscript-derived datasets. */
  manuscriptFile?: string
  manuscriptSha256?: string
}

export type AtlasGenealogyPerson = {
  /** Position-scoped unique id, e.g. "luke-07-joseph" — duplicate names are distinct people. */
  id: string
  name: string
  list: GenealogyListId
  /** Order within the list; 0 = Jesus (subject) in Luke. */
  position: number
  /** Branch segment id, e.g. "set-1-abraham-to-david", "david-to-abraham-shared". */
  segment: string
  /** Exact Scripture locator, e.g. "Matthew 1:6". */
  verse: string
  /** Father within the same list; null where Scripture gives none (heads, Adam, Jesus). */
  parentId: string | null
  /** Scripture's own wording where it qualifies the entry (never invented biography). */
  note?: string
  /** Biblical significance — only explicit Scripture/manuscript statements. */
  significance?: string
  /** Supporting references for milestone entries (KJV). */
  scriptures?: ScriptureReferenceData[]
}

export type AtlasGenealogyList = {
  id: GenealogyListId
  title: string
  source: AtlasGenealogySource
  /** true = complete record of the cited passage; false = selected milestones. */
  complete: boolean
  /** Editorial qualifications rendered with the list (traditional interpretations, omissions). */
  qualifications: string[]
  persons: AtlasGenealogyPerson[]
  editorialStatus: "draft"
  scriptureVerification: "unverified"
  provenance: string
}

export type AtlasGenealogySources = {
  translation: string
  fetchedFrom: string
  retrievedAt: string
  snapshots: { file: string; sha256: string; url: string }[]
}

/** Eras used by the timeline explorer (ordered). */
export const TIMELINE_ERAS = [
  "Eternal purpose",
  "Creation and fall",
  "Patriarchs",
  "Exodus and Law",
  "Kingdom and prophets",
  "Christ",
  "Church",
  "Consummation",
] as const

export type TimelineEra = (typeof TIMELINE_ERAS)[number]

export type TimelineClassification =
  | "historical-event"
  | "promise"
  | "fulfilment"
  | "future-prophetic"

export type AtlasTimelineEvent = {
  id: string
  title: string
  era: TimelineEra
  /** Canonical narrative sequence, 1-based. No numeric dates are asserted. */
  sequence: number
  scriptures: ScriptureReferenceData[]
  description: string
  relatedIndividuals: string[]
  relatedCovenants: string[]
  /** Canonical chapter ids from the atlas registry. */
  relatedChapterIds: string[]
  /**
   * The atlas asserts no disputed chronological dates: sequence is the
   * biblical narrative order; certainty records what Scripture itself makes
   * explicit versus undated.
   */
  chronologicalCertainty: "explicit-sequence" | "sequential-undated"
  classification: TimelineClassification
  /** "manuscript" = one of the manuscript's milestone movements; descriptions developed from cited Scripture are recorded in provenance. */
  contentOrigin: "manuscript" | "newly-developed"
  editorialStatus: "draft"
  scriptureVerification: "unverified"
  provenance: string
}

/* ------------------------------------------------------------------ */
/* EV-ATLAS-04 — Covenant and theological explorers                    */
/* ------------------------------------------------------------------ */

/** EV-BIBLE-AUTHORITY-001 §3 categories, extended per EV-ATLAS-04 §4. */
export type ContentClassification =
  | "explicit-scripture"
  | "theological-interpretation"
  | "traditional-interpretation"
  | "illustrative-typology"
  | "practical-application"

export type AtlasProvision = {
  label: string
  reference: ScriptureReferenceData
  note?: string
}

export type AtlasProvisionSet = {
  id: string
  title: string
  classification: ContentClassification
  items: AtlasProvision[]
}

export type AtlasTeachingEntry = {
  id: string
  heading: string
  body: string
  scriptures: ScriptureReferenceData[]
  classification: ContentClassification
  /** Manuscript-derived teaching vs newly developed from Scripture — never conflated. */
  origin: "manuscript" | "newly-developed"
  relatedChapterIds: string[]
  relatedTimelineEventIds: string[]
  provenance: string
}

export type AtlasThemeExplorer = {
  /** The six thematic explorers plus the separately registered EV-ATLAS-04A epilogue. */
  id: "blood" | "priesthood" | "dwelling" | "salvation" | "kingdom" | "paradise" | "rod-of-his-strength"
  title: string
  subtitle: string
  /** How this theme finds its centre in Jesus Christ (chapter 01/10 threads). */
  christFocus: string
  progressions: AtlasProgression[]
  comparisonTables: AtlasComparisonTable[]
  entries: AtlasTeachingEntry[]
  provisionSets: AtlasProvisionSet[]
  /** Reflection questions — manuscript chapter-discussion questions. */
  reflection: string[]
  application: string[]
  /** Theological safeguards rendered with the theme. */
  qualifications: string[]
  relatedChapterIds: string[]
  relatedTimelineEventIds: string[]
  /** Optional explorer-level master illustration (epilogue panorama), joined by the gallery like chapter illustrations. */
  illustration?: AtlasIllustration
  editorialStatus: "draft"
  scriptureVerification: "unverified"
  provenance: string
}

export type AtlasCovenant = {
  id: string
  name: string
  biblicalContext: string
  parties: string
  promises: string[]
  obligations: string
  /** Moses mediated the Mosaic Covenant; Aaron served as high priest — offices never merged. "None recorded" where Scripture names none. */
  mediator: string
  /** Only where Scripture explicitly establishes one; otherwise an explicit "none identified" statement — never invented. */
  sign: string
  sacrificialProvision: string
  relationToPreceding: string
  relationToChrist: string
  scriptures: ScriptureReferenceData[]
  relatedChapterIds: string[]
  relatedTimelineEventIds: string[]
  editorialStatus: "draft"
  scriptureVerification: "unverified"
  provenance: string
}

/* ------------------------------------------------------------------ */
/* EV-ATLAS-05 — Illustration gallery and resource centre              */
/* ------------------------------------------------------------------ */

/**
 * Gallery metadata for one imported plate (EV-ATLAS-05 §4). Joins to the
 * chapter/front-matter illustration record by `file` — caption, alt text and
 * artworkState stay owned by the chapter record (single source of truth);
 * publication eligibility is derived, never stored. Checksum and byte size
 * live in the generated import inventory (ATLAS_ARTWORK_INVENTORY).
 */
export type AtlasGalleryPlate = {
  /** Exact filename in ATLAS_ARTWORK_INVENTORY, e.g. "image12.jpg". */
  file: string
  /** "atlas-plate-01"…"atlas-plate-10"; null for front-matter artwork. */
  plateId: string | null
  title: string
  /** Canonical chapter id, or null for front-matter plates. */
  chapterId: string | null
  /** Explorer id owning the illustration record, when the plate is explorer artwork (epilogue panorama). */
  explorerId?: string | null
  description: string
  format: "png" | "jpeg"
  widthPx: number
  heightPx: number
  /** Thumbnail filename served through the same protected artwork route. */
  thumbnailFile: string
  /** Originals are never overwritten; relationships between versions are explicit text. */
  versionRelations: string[]
  scriptures: ScriptureReferenceData[]
  theologicalClassification: ContentClassification
  /** Known artwork issues; ids into ATLAS_ARTWORK_CORRECTIONS. */
  correctionIds: string[]
  editorialStatus: "draft" | "approved"
  artworkVerification: "unverified" | "approved"
  provenance: string
}

/** One entry of the consolidated artwork correction register (EV-ATLAS-05 §6). */
export type AtlasArtworkCorrection = {
  id: string
  issue: string
  /** Affected asset filenames (plates and/or thumbnails). */
  assetFiles: string[]
  /** Required correction; never auto-approved. */
  requiredCorrection: string
  /** Human reviewer — null until assigned; identity is mandatory to close. */
  responsibleReviewer: string | null
  verificationStatus: "open" | "corrected-pending-verification" | "verified"
  source: string
}

/** Teaching-resource categories rendered as the resource-centre sections (§8). */
export type AtlasResourceCategory =
  | "books-manuscripts"
  | "posters"
  | "workbooks"
  | "presentations"
  | "chapter-resources"
  | "interactive-tools"
  | "epilogue-resources"

/** Honest availability states (§7). "missing" resources have no bytes and no link. */
export type AtlasResourceAvailability =
  | "missing"
  | "imported"
  | "pending-review"
  | "approved"
  | "superseded"

/**
 * Teaching resource registry entry (§7). A resource claims a file ONLY when
 * its bytes were located, copied into content/biblical-atlas/resources/ and
 * checksum-verified by scripts/atlas/import_resources.py (facts joined by
 * `fileId` from the generated resource-files module). Missing deliverables
 * stay file-less with an honest note — never fabricated.
 */
export type AtlasTeachingResource = {
  id: string
  title: string
  description: string
  category: AtlasResourceCategory
  /** Key into the generated RESOURCE_FILES facts; null when no verified bytes exist. */
  fileId: string | null
  /** In-app route for interactive tools; null for file downloads. */
  appHref: string | null
  version: string
  provenance: string
  /** Canonical chapter ids this resource serves; [] for programme-wide/epilogue. */
  relatedChapterIds: string[]
  availability: AtlasResourceAvailability
  /** Required when availability is "missing"/"superseded": says when/why. */
  note?: string
  /** Authorial approval state (decision registers); distinct from publication
   * authorisation, which `publicationEligible` alone governs. */
  editorialStatus: "draft" | "approved"
  publicationEligible: false
}

/** Generated byte-facts for a copied resource file (do not edit by hand). */
export type AtlasResourceFileFacts = {
  /** Path relative to the fact map's delivery root: RESOURCE_FILES →
   * content/biblical-atlas/resources/; REGENERATED_FILES →
   * docs/biblical-atlas/regenerated-collection/v1/. */
  path: string
  sha256: string
  bytes: number
  format: "docx" | "pdf" | "pptx" | "zip" | "json" | "md"
}
