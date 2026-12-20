/**
 * Teaching resource registry (EV-ATLAS-05 §7/§8/§10).
 *
 * A resource claims bytes ONLY via `fileId` joining the generated
 * RESOURCE_FILES facts (scripts/atlas/import_resources.py — located, copied
 * and checksum-verified 2026-12-17). Missing deliverables stay file-less
 * with an honest note; nothing is fabricated. Byte-identical duplicate
 * sources are registered once under the canonical id, with duplicates named
 * in provenance. The epilogue collection (§10) is exported SEPARATELY and
 * never merged into the canonical ten-chapter resources.
 */
import type { AtlasTeachingResource } from "../../lib/biblical-atlas/types"
import { REGENERATED_FILES } from "./regenerated-files"

const VERIFIED = "Located in C:\\Users\\David\\Downloads, copied into content/biblical-atlas/resources/ and checksum-verified 2026-12-17 by scripts/atlas/import_resources.py."

function fileResource(
  id: string,
  title: string,
  description: string,
  category: AtlasTeachingResource["category"],
  fileId: string,
  version: string,
  provenance: string,
  relatedChapterIds: string[] = [],
): AtlasTeachingResource {
  return {
    id,
    title,
    description,
    category,
    fileId,
    appHref: null,
    version,
    provenance: `${provenance} ${VERIFIED}`,
    relatedChapterIds,
    availability: "approved",
    editorialStatus: "approved",
    publicationEligible: false,
  }
}

function missingResource(
  id: string,
  title: string,
  description: string,
  note: string,
): AtlasTeachingResource {
  return {
    id,
    title,
    description,
    category: "epilogue-resources",
    fileId: null,
    appHref: null,
    version: "n/a",
    provenance: "EV-ATLAS-05 §10 deliverable — superseded by the reconciled regenerated editions in docs/biblical-atlas/regenerated-collection/v1/ (J, conditionally accepted; checksums in MANIFEST.json). No bytes served through protected delivery yet — never fabricated, never advertised as downloadable.",
    relatedChapterIds: [],
    availability: "missing",
    note,
    editorialStatus: "draft",
    publicationEligible: false,
  }
}

const CHAPTER_IDS = [
  "ev-atlas-01-master-timeline",
  "ev-atlas-02-promised-seed",
  "ev-atlas-03-covenants-of-god",
  "ev-atlas-04-the-blood",
  "ev-atlas-05-priesthood",
  "ev-atlas-06-dwelling-of-god",
  "ev-atlas-07-salvation",
  "ev-atlas-08-kingdom-of-god",
  "ev-atlas-09-paradise-restored",
  "ev-atlas-10-jesus-christ-the-centre",
]

const POSTER_TITLES = [
  "The Master Timeline",
  "The Promised Seed",
  "The Covenants of God",
  "The Blood",
  "The Priesthood",
  "The Dwelling of God",
  "Salvation",
  "The Kingdom of God",
  "Paradise Lost to Paradise Restored",
  "Jesus Christ",
]

/** Canonical ten-chapter resource registry (epilogue resources are separate). */
export const ATLAS_TEACHING_RESOURCES: AtlasTeachingResource[] = [
  fileResource(
    "res-master-docx",
    "Master Word manuscript",
    "From Creation to Eternity — Revised Master manuscript (.docx), the authoritative teaching source for the atlas import.",
    "books-manuscripts",
    "master-docx",
    "Revised Master (imported EV-ATLAS-02)",
    "Primary source; sha256 aa2a5eda30489a46… matches the EV-ATLAS-02 import record.",
  ),
  fileResource(
    "res-master-pdf",
    "Illustrated master PDF",
    "From Creation to Eternity — Revised Master, illustrated PDF edition.",
    "books-manuscripts",
    "master-pdf",
    "Revised Master PDF (2026-12)",
    "sha256 7c4cfa5397090f0a… matches the EV-ATLAS-02 import record.",
  ),
  fileResource(
    "res-teaching-atlas-pdf",
    "Corrected Teaching Atlas PDF",
    "Echoes & Visions Teaching Atlas — corrected teaching atlas PDF edition.",
    "books-manuscripts",
    "teaching-atlas-pdf",
    "Teaching Atlas PDF (2026-12)",
    "sha256 0ea5783e8547f0de…; byte-identical duplicate located: 'Echoes_and_Visions_Teaching_Atlas (1).pdf' — registered once.",
  ),
  fileResource(
    "res-workbook-docx",
    "Companion Bible Study Workbook (Word)",
    "From Creation to Eternity companion study workbook, Word edition.",
    "workbooks",
    "workbook-docx",
    "Workbook (2026-12)",
    "sha256 f7cc71ea2d19d4a7…; byte-identical duplicate located: '…Workbook (1).docx' — registered once.",
  ),
  fileResource(
    "res-workbook-pdf",
    "Companion Bible Study Workbook (PDF)",
    "From Creation to Eternity companion study workbook, PDF edition.",
    "workbooks",
    "workbook-pdf",
    "Workbook PDF (2026-12)",
    "sha256 fba5f47cb7e30863… matches the EV-ATLAS-02 import record.",
  ),
  fileResource(
    "res-master-pptx",
    "Master 108-slide PowerPoint",
    "From Creation to Eternity Teaching Series — the master 108-slide presentation.",
    "presentations",
    "master-pptx",
    "Teaching Series (2026-12)",
    "sha256 286c2d9142a53e5b…; byte-identical duplicates located: 'Biblical_Teaching_Atlas_108_Slides.pptx' (+ '(1)', '(2)') — registered once.",
  ),
  fileResource(
    "res-ten-presentations-zip",
    "Ten presentations ZIP collection",
    "The ten individual chapter presentations as a single ZIP collection.",
    "presentations",
    "ten-presentations-zip",
    "Ten Presentations ZIP (2026-12)",
    "sha256 1a72c25a6052b43c…; members extracted and registered individually below.",
  ),
  fileResource(
    "res-ten-posters-zip",
    "Ten-page teaching poster collection",
    "The ten individual teaching posters as a single ZIP collection.",
    "posters",
    "ten-posters-zip",
    "Ten Posters ZIP (2026-12)",
    "sha256 a1982f148da2244a…; members extracted and registered individually below.",
  ),
  fileResource(
    "res-atlas-master-zip",
    "Biblical Teaching Atlas master ZIP",
    "ZIP wrapper containing a byte-identical copy of the master 108-slide presentation.",
    "presentations",
    "atlas-master-zip",
    "Atlas Master ZIP (2026-12)",
    "sha256 f7ef506e02462bca…; content duplicates res-master-pptx — kept for completeness, not a separate teaching artifact.",
  ),
  ...POSTER_TITLES.map((title, i) =>
    fileResource(
      `res-poster-${String(i + 1).padStart(2, "0")}`,
      `Teaching poster ${String(i + 1).padStart(2, "0")} — ${title}`,
      `Individual teaching poster for chapter ${String(i + 1).padStart(2, "0")}.`,
      "chapter-resources",
      `poster-${String(i + 1).padStart(2, "0")}`,
      "Poster (2026-12)",
      "Extracted from Echoes_and_Visions_Ten_Posters.zip.",
      [CHAPTER_IDS[i]],
    ),
  ),
  ...POSTER_TITLES.map((title, i) =>
    fileResource(
      `res-presentation-${String(i + 1).padStart(2, "0")}`,
      `Chapter presentation ${String(i + 1).padStart(2, "0")} — ${title}`,
      `Individual PowerPoint presentation for chapter ${String(i + 1).padStart(2, "0")}.`,
      "chapter-resources",
      `presentation-${String(i + 1).padStart(2, "0")}`,
      "Presentation (2026-12)",
      "Extracted from From_Creation_to_Eternity_Ten_Presentations.zip.",
      [CHAPTER_IDS[i]],
    ),
  ),
]

/**
 * Reconciled regenerated collection v1 (FINAL-002 §4 / FINAL-005 §7), served
 * through protected delivery from docs/biblical-atlas/regenerated-collection/v1
 * (FINAL-010 §3). Titles/categories derive from the collection layout; the
 * originals above remain registered and served unchanged — nothing superseded
 * is removed. Publication authorisation stays withheld (publicationEligible).
 */
const REGEN_ROOT_TITLES: Record<string, { title: string; category: AtlasTeachingResource["category"]; description: string }> = {
  "digital-atlas-verification": { title: "Digital atlas verification record (reconciled v1)", category: "books-manuscripts", description: "Verification record for the regenerated digital atlas surfaces." },
  "epilogue-cinematic-poster-v1": { title: "Epilogue cinematic poster (reconciled edition)", category: "epilogue-resources", description: "High-contrast concluding poster, reconciled regenerated edition." },
  "epilogue-companion-study-v1": { title: "Epilogue companion study (reconciled edition)", category: "epilogue-resources", description: "Companion study for the Rod of His Strength epilogue, reconciled regenerated edition." },
  "epilogue-presentation-v1": { title: "Epilogue presentation (reconciled edition)", category: "epilogue-resources", description: "Dedicated epilogue teaching presentation, reconciled regenerated edition." },
  "epilogue-teaching-manuscript-v1": { title: "Epilogue teaching manuscript (reconciled edition)", category: "epilogue-resources", description: "Concluding teaching manuscript with the complete Psalm 110:1–7 exposition, reconciled regenerated edition." },
  "master-collection-v1": { title: "Consolidated master collection (ZIP, reconciled v1)", category: "books-manuscripts", description: "The full reconciled 33-file teaching collection as one ZIP." },
  "master-manuscript-revised-v1": { title: "Master manuscript (reconciled edition, DOCX/PDF)", category: "books-manuscripts", description: "From Creation to Eternity revised master manuscript, reconciled regenerated edition." },
  "master-presentation-revised-v1": { title: "Master presentation — 113 reconciled slides", category: "presentations", description: "Master presentation reconciled against the approved 108-slide original (restored teaching material + original visual design)." },
  "scripture-index-v1": { title: "Regenerated Scripture index (JSON, 225 distinct references)", category: "books-manuscripts", description: "Machine-verified KJV Scripture index for the reconciled collection." },
  "scripture-index-v1-md": { title: "Regenerated Scripture index (Markdown)", category: "books-manuscripts", description: "Human-readable KJV Scripture index for the reconciled collection." },
  "teaching-workbook-revised-v1": { title: "Teaching workbook (reconciled edition, DOCX/PDF)", category: "workbooks", description: "Companion Bible study workbook, reconciled regenerated edition." },
}

export const REGENERATED_V1_RESOURCES: AtlasTeachingResource[] = Object.entries(
  REGENERATED_FILES,
).map(([fileId, facts]) => {
  const chapterMatch = /^(?:posters|presentations)\/chapter-(\d{2})-/.exec(facts.path)
  const isPoster = facts.path.startsWith("posters/")
  const meta = chapterMatch
    ? {
        title: `${isPoster ? "Teaching poster" : "Chapter presentation"} ${chapterMatch[1]} (reconciled edition)`,
        category: (isPoster ? "posters" : "presentations") as AtlasTeachingResource["category"],
        description: `Reconciled regenerated edition for chapter ${chapterMatch[1]}.`,
        chapter: Number(chapterMatch[1]),
      }
    : { ...REGEN_ROOT_TITLES[fileId], chapter: 0 }
  return {
    id: `regen-${fileId}`,
    title: meta.title,
    description: meta.description,
    category: meta.category,
    fileId,
    appHref: null,
    version: "Reconciled v1 (FINAL-002 §4 / FINAL-005 §7)",
    provenance: `Regenerated collection v1 — docs/biblical-atlas/regenerated-collection/v1/${facts.path}; sha256 ${facts.sha256.slice(0, 16)}… pinned in MANIFEST.json; served through protected editor-only delivery (FINAL-010 §3).`,
    relatedChapterIds: meta.chapter ? [CHAPTER_IDS[meta.chapter - 1]] : [],
    availability: "approved",
    editorialStatus: "approved",
    publicationEligible: false,
  }
})

/** Interactive teaching tools (§8 section 6) — in-app routes, not file downloads. */
export const ATLAS_INTERACTIVE_TOOLS: AtlasTeachingResource[] = [
  {
    id: "res-tool-timeline",
    title: "Interactive biblical timeline",
    description: "18 events from eternal purpose to new creation, filterable by era.",
    category: "interactive-tools",
    fileId: null,
    appHref: "/biblical-atlas/timeline",
    version: "Final (M09 reconciled)",
    provenance: "In-app experience (EV-ATLAS-03); author-approved (C.1–C.12 / J conditional acceptance), editor-gated; publication under HOLD.",
    relatedChapterIds: [],
    availability: "approved",
    editorialStatus: "approved",
    publicationEligible: false,
  },
  {
    id: "res-tool-genealogies",
    title: "Genealogy explorer",
    description: "Matthew 1 and Luke 3 datasets with segment-aware comparison.",
    category: "interactive-tools",
    fileId: null,
    appHref: "/biblical-atlas/genealogies",
    version: "Final (M09 reconciled)",
    provenance: "In-app experience (EV-ATLAS-03); author-approved (C.1–C.12 / J conditional acceptance), editor-gated; publication under HOLD.",
    relatedChapterIds: ["ev-atlas-02-promised-seed"],
    availability: "approved",
    editorialStatus: "approved",
    publicationEligible: false,
  },
  {
    id: "res-tool-covenants",
    title: "Covenant explorer",
    description: "Five covenants compared facet by facet, with the four New Covenant provisions.",
    category: "interactive-tools",
    fileId: null,
    appHref: "/biblical-atlas/covenants",
    version: "Final (M09 reconciled)",
    provenance: "In-app experience (EV-ATLAS-04); author-approved (C.1–C.12 / J conditional acceptance), editor-gated; publication under HOLD.",
    relatedChapterIds: ["ev-atlas-03-covenants-of-god"],
    availability: "approved",
    editorialStatus: "approved",
    publicationEligible: false,
  },
  {
    id: "res-tool-explorers",
    title: "Theological explorers",
    description: "Six redemptive-theme explorers — blood, priesthood, dwelling, salvation, kingdom, paradise.",
    category: "interactive-tools",
    fileId: null,
    appHref: "/biblical-atlas/explore",
    version: "Final (M09 reconciled)",
    provenance: "In-app experience (EV-ATLAS-04); author-approved (C.1–C.12 / J conditional acceptance), editor-gated; publication under HOLD.",
    relatedChapterIds: [],
    availability: "approved",
    editorialStatus: "approved",
    publicationEligible: false,
  },
]

/**
 * EV-ATLAS-05 §10 — concluding resource collection, registered SEPARATELY.
 * Only actually supplied deliverables carry files; the rest are honestly
 * "missing". The interactive diagram exists as the in-app epilogue route.
 */
export const EPILOGUE_RESOURCE_COLLECTION: {
  title: string
  resources: AtlasTeachingResource[]
} = {
  title: "The Rod of His Strength — From Heavenly Zion to the Nations of the Earth",
  resources: [
    {
      id: "res-epilogue-manuscript",
      title: "Comprehensive concluding teaching manuscript",
      description: "Dedicated manuscript for the concluding epilogue.",
      category: "epilogue-resources",
      fileId: "epilogue-teaching-manuscript-v1",
      appHref: null,
      version: "Reconciled v1 (FINAL-002 §4 / FINAL-005 §7)",
      provenance: "Reconciled regenerated edition served through protected delivery (FINAL-010 §3); complete Psalm 110:1–7 exposition preserved; sha256 pinned in MANIFEST.json.",
      relatedChapterIds: [],
      availability: "approved",
      editorialStatus: "approved",
      publicationEligible: false,
    },
    missingResource(
      "res-epilogue-illustration",
      "Cinematic master illustration",
      "Concluding illustration per EV-ATLAS-05 §11 requirements.",
      "Supplied and APPROVED: the R8 panorama (epilogue-panorama-rod-dove_v1.png, plate 11, sha256 1d58439bd3919e1b…) renders in the Rod of His Strength explorer and gallery via the protected artwork route; never fabricated. A cinematic-poster rendering ships in the regenerated collection (epilogue-cinematic-poster-v1.pdf).",
    ),
    {
      id: "res-epilogue-poster",
      title: "High-contrast teaching poster",
      description: "Print poster of the concluding synthesis.",
      category: "epilogue-resources",
      fileId: "epilogue-cinematic-poster-v1",
      appHref: null,
      version: "Reconciled v1 (FINAL-002 §4 / FINAL-005 §7)",
      provenance: "Reconciled regenerated edition served through protected delivery (FINAL-010 §3); sha256 pinned in MANIFEST.json.",
      relatedChapterIds: [],
      availability: "approved",
      editorialStatus: "approved",
      publicationEligible: false,
    },
    {
      id: "res-epilogue-pptx",
      title: "Dedicated PowerPoint presentation",
      description: "Epilogue teaching presentation.",
      category: "epilogue-resources",
      fileId: "epilogue-presentation-v1",
      appHref: null,
      version: "Reconciled v1 (FINAL-002 §4 / FINAL-005 §7)",
      provenance: "Reconciled regenerated edition served through protected delivery (FINAL-010 §3); sha256 pinned in MANIFEST.json.",
      relatedChapterIds: [],
      availability: "approved",
      editorialStatus: "approved",
      publicationEligible: false,
    },
    {
      id: "res-epilogue-diagram",
      title: "Interactive theological diagram",
      description:
        "The Rod of His Strength explorer: heavenly Zion, throne, rod of authority, the Spirit's liberating ministry, Ark refuge and the nations — with the anchor within the veil.",
      category: "epilogue-resources",
      fileId: null,
      appHref: "/biblical-atlas/explore/rod-of-his-strength",
      version: "Final (M09 reconciled; R8 approved)",
      provenance: "In-app experience (EV-ATLAS-04A); author-approved (C.1–C.12 / J conditional acceptance), editor-gated; publication under HOLD. Maintains the 04A theological qualifications (rod↔Spirit synthesis labelled; Spirit a divine Person; present reign vs consummation; mission never coercive).",
      relatedChapterIds: [],
      availability: "approved",
      editorialStatus: "approved",
      publicationEligible: false,
    },
    missingResource(
      "res-epilogue-documentary",
      "Concluding documentary episode",
      "Documentary treatment of the concluding synthesis.",
      "Not supplied as of 2026-12-17; future deliverable.",
    ),
  ],
}
