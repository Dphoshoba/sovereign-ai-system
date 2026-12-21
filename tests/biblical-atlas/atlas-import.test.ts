import { createHash } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import ChapterCard from "../../components/biblical-atlas/ChapterCard"
import ChapterContents from "../../components/biblical-atlas/ChapterContents"
import ComparisonTable from "../../components/biblical-atlas/ComparisonTable"
import IllustrationViewer from "../../components/biblical-atlas/IllustrationViewer"
import KeyTruths from "../../components/biblical-atlas/KeyTruths"
import ProgressionDiagram from "../../components/biblical-atlas/ProgressionDiagram"
import TeachingSection from "../../components/biblical-atlas/TeachingSection"
import { atlasChapterBlockReason, isAtlasChapterPubliclyAvailable } from "../../lib/biblical-atlas/publication-guard"
import {
  ATLAS_ARTWORK_INVENTORY,
  ATLAS_CHAPTERS,
  ATLAS_FRONT_MATTER,
  ATLAS_RESOURCE_MANIFEST,
  ATLAS_SOURCES,
  getAdjacentChapters,
  getChapterBySlug,
} from "../../lib/biblical-atlas/registry"
import type { AtlasChapter } from "../../lib/biblical-atlas/types"
import { validateAtlasRegistry } from "../../lib/biblical-atlas/validation"

const root = process.cwd()

/**
 * Book-name reference shape used by the manuscript: "Genesis 3:15",
 * "Hebrews 5–10", "2 Samuel 7", "Revelation 21–22", "1 Corinthians 15:24–28".
 * Also allows the manuscript's elided continuation form "9:15" (implied book
 * carried from the previous reference in the same list, e.g. "Hebrews 8:6–13;
 * 9:15"); the elision is preserved as written and flagged for editorial review.
 */
const SCRIPTURE_PATTERN =
  /^(?:(?:[1-3]\s)?[A-Z][a-zA-Z]+(?:\s(?:[A-Z][a-zA-Z]+|of))*\s\d+(?::\d+(?:[–-]\d+)?)?(?:[–-]\d+)?|\d+:\d+(?:[–-]\d+)?)$/

function fullyApproved(chapter: AtlasChapter): AtlasChapter {
  const clone = structuredClone(chapter)
  clone.review.editorial = {
    status: "approved",
    approvedBy: "director@echoesandvisions.test",
    approvedAt: "2026-12-16T00:00:00.000Z",
    note: "Fixture.",
  }
  clone.review.scripture = {
    status: "verified",
    verifiedBy: "editor@echoesandvisions.test",
    verifiedAt: "2026-12-16T00:00:00.000Z",
  }
  clone.review.artwork = {
    status: "verified",
    verifiedBy: "editor@echoesandvisions.test",
    verifiedAt: "2026-12-16T00:00:00.000Z",
  }
  for (const illustration of clone.illustrations) {
    illustration.artworkState = "verified"
  }
  return clone
}

describe("manuscript import completeness", () => {
  it("imports all ten chapters with real teaching content", () => {
    expect(ATLAS_CHAPTERS).toHaveLength(10)
    expect(validateAtlasRegistry(ATLAS_CHAPTERS)).toEqual([])
    for (const chapter of ATLAS_CHAPTERS) {
      expect(chapter.subtitle, chapter.slug).toBeTruthy()
      expect(chapter.foundationalScriptures.length, chapter.slug).toBeGreaterThanOrEqual(2)
      expect(chapter.teachingSections.length, chapter.slug).toBeGreaterThanOrEqual(6)
      expect(chapter.discussionQuestions, chapter.slug).toHaveLength(3)
      expect(chapter.practicalApplications.length, chapter.slug).toBeGreaterThanOrEqual(1)
      expect(chapter.externalResources, chapter.slug).toHaveLength(2)
      expect(chapter.illustrations, chapter.slug).toHaveLength(1)
      for (const section of chapter.teachingSections) {
        expect(section.body.length, `${chapter.slug}/${section.heading}`).toBeGreaterThan(80)
      }
    }
  })

  it("imports plate artwork with explicit review states — import never verifies", () => {
    for (const chapter of ATLAS_CHAPTERS) {
      const plate = chapter.illustrations[0]
      expect(plate.plate, chapter.slug).toMatch(/^Atlas plate \d{2}$/)
      expect(plate.caption?.length, chapter.slug).toBeGreaterThan(20)
      expect(plate.alt, chapter.slug).toBeTruthy()
      expect(["imported", "pending-review", "corrections-required", "approved"], chapter.slug).toContain(plate.artworkState)
      // Unverified plates are served only through the authenticated route.
      expect(plate.src, chapter.slug).toMatch(/^\/api\/biblical-atlas\/artwork\/[\w.-]+$/)
    }
    // FINAL-002 §3 intake (2026-12-19): the chromosome-claim plate is served as the
    // inspected + accepted corrected edition; the original stays in the inventory.
    const seed = getChapterBySlug("promised-seed")?.illustrations[0]
    expect(seed?.artworkState).toBe("approved")
    expect(seed?.src).toBe("/api/biblical-atlas/artwork/image12_v2.png")
    expect(ATLAS_ARTWORK_INVENTORY.some((a) => a.file === "image12.jpg")).toBe(true)
  })

  it("preserves manuscript progressions and records absent structures honestly", () => {
    expect(getChapterBySlug("master-timeline")?.progressions).toHaveLength(1)
    expect(getChapterBySlug("promised-seed")?.progressions).toHaveLength(1)
    for (const chapter of ATLAS_CHAPTERS) {
      // The manuscript has no dated chronology and no tabular data.
      expect(chapter.timeline, chapter.slug).toEqual([])
      expect(chapter.comparisonTables, chapter.slug).toEqual([])
      expect(chapter.teachingSummary, chapter.slug).toBeNull()
    }
  })

  it("maps explicit cross-references only (seven threads for chapters 01 and 10)", () => {
    expect(getChapterBySlug("master-timeline")?.relatedChapterIds).toHaveLength(7)
    expect(getChapterBySlug("jesus-christ-the-centre")?.relatedChapterIds).toHaveLength(7)
    expect(getChapterBySlug("the-blood")?.relatedChapterIds).toEqual([])
  })

  it("imports front matter, epilogue and the scripture index", () => {
    expect(ATLAS_FRONT_MATTER.dedication.length).toBeGreaterThanOrEqual(2)
    expect(ATLAS_FRONT_MATTER.editorialNote).toMatch(/not a verbatim compilation/)
    expect(ATLAS_FRONT_MATTER.epilogue.length).toBeGreaterThanOrEqual(3)
    expect(ATLAS_FRONT_MATTER.scriptureIndex).toHaveLength(10)
    expect(ATLAS_FRONT_MATTER.frontArtwork).toHaveLength(2)
    expect(ATLAS_FRONT_MATTER.frontArtwork[0].artworkState).toBe("approved") // E.5 accepted FINAL-005 §2
    expect(ATLAS_FRONT_MATTER.frontArtwork[1].file).toBe("image1_v2.png") // FINAL-012 Rapture edition
    expect(ATLAS_FRONT_MATTER.frontArtwork[1].artworkState).toBe("approved")
  })
})

describe("source provenance", () => {
  it("records the primary source checksum and extraction date", () => {
    expect(ATLAS_SOURCES.primary.file).toBe("From_Creation_to_Eternity_Revised_Master.docx")
    expect(ATLAS_SOURCES.primary.sha256).toMatch(/^[0-9a-f]{64}$/)
    expect(ATLAS_SOURCES.primary.bytes).toBe(14268428)
    expect(new Date(ATLAS_SOURCES.primary.extractedAt).getTime()).not.toBeNaN()
    for (const chapter of ATLAS_CHAPTERS) {
      expect(chapter.provenance).toContain(ATLAS_SOURCES.primary.sha256)
      expect(chapter.contentVersion).toBe("0.2.0")
    }
  })

  it("matches every artwork file on disk against its recorded checksum", () => {
    // Disk-driven: the inventory must cover exactly the non-thumbnail artwork files.
    const onDisk = readdirSync(join(root, "content/biblical-atlas/artwork"))
      .filter((f) => !f.startsWith("thumb_"))
      .sort()
    expect(ATLAS_ARTWORK_INVENTORY.map((a) => a.file).sort()).toEqual(onDisk)
    for (const asset of ATLAS_ARTWORK_INVENTORY) {
      const data = readFileSync(join(root, "content/biblical-atlas/artwork", asset.file))
      expect(createHash("sha256").update(data).digest("hex"), asset.file).toBe(asset.sha256)
      expect(data.byteLength, asset.file).toBe(asset.bytes)
    }
  })
})

describe("scripture references", () => {
  it("every structured reference is well-formed and records its translation", () => {
    let count = 0
    const refs = [
      ...ATLAS_CHAPTERS.flatMap((c) => c.foundationalScriptures),
      ...ATLAS_CHAPTERS.flatMap((c) => c.teachingSections.flatMap((s) => s.furtherReading ?? [])),
    ]
    for (const ref of refs) {
      expect(ref.reference, ref.reference).toMatch(SCRIPTURE_PATTERN)
      expect(ref.translation).toBe("KJV")
      count += 1
    }
    expect(count).toBeGreaterThanOrEqual(40)
  })
})

describe("draft and artwork protection", () => {
  it("keeps every chapter lacking complete verification blocked from public access", () => {
    for (const chapter of ATLAS_CHAPTERS) {
      const reason = atlasChapterBlockReason(chapter)
      if (chapter.review.artwork.status !== "verified") {
        expect(reason, chapter.slug).toMatch(/Artwork verification/)
        expect(isAtlasChapterPubliclyAvailable(chapter), chapter.slug).toBe(false)
      } else {
        // Author-approved chapters pass the chapter guard; public exposure still
        // requires M10 publication authorisation (editor gate + HOLD) — the guard
        // is a capability check, never an authorisation.
        expect(reason, chapter.slug).toBeNull()
      }
    }
  })

  it("walks the full editorial state transition chain to publishable", () => {
    // FINAL-012 §4: no chapter remains artwork-blocked; exercise the guard from a
    // clone whose artwork is still pending review.
    const chapter = structuredClone(getChapterBySlug("kingdom-of-god")!)
    chapter.illustrations[0].artworkState = "pending-review"
    expect(atlasChapterBlockReason(chapter)).toMatch(/Artwork verification|pending-review/)

    // The guard chain still demands every stage — walk it from a drafted clone.
    const draft = structuredClone(chapter)
    draft.review.editorial = { status: "draft", approvedBy: null, approvedAt: null, note: null }
    expect(atlasChapterBlockReason(draft)).toMatch(/editorial approval/)

    const inReview = structuredClone(draft)
    inReview.review.editorial.status = "in-review"
    expect(atlasChapterBlockReason(inReview)).toMatch(/editorial approval/)

    const approved = structuredClone(inReview)
    approved.review.editorial = {
      status: "approved",
      approvedBy: "director@echoesandvisions.test",
      approvedAt: "2026-12-16T00:00:00.000Z",
      note: null,
    }
    approved.review.scripture = { status: "unverified", verifiedBy: null, verifiedAt: null }
    expect(atlasChapterBlockReason(approved)).toMatch(/Scripture verification/)

    const scriptureVerified = structuredClone(approved)
    scriptureVerified.review.scripture = {
      status: "verified",
      verifiedBy: "editor@echoesandvisions.test",
      verifiedAt: "2026-12-16T00:00:00.000Z",
    }
    expect(atlasChapterBlockReason(scriptureVerified)).toMatch(/Artwork verification|pending-review/)

    const artworkVerified = structuredClone(scriptureVerified)
    artworkVerified.review.artwork = {
      status: "verified",
      verifiedBy: "editor@echoesandvisions.test",
      verifiedAt: "2026-12-16T00:00:00.000Z",
    }
    // Plate itself is still an editorial proof — still blocked.
    expect(atlasChapterBlockReason(artworkVerified)).toMatch(/pending-review|corrections-required|imported/)

    expect(atlasChapterBlockReason(fullyApproved(chapter))).toBeNull()
  })

  it("renders missing artwork safely", () => {
    const html = renderToStaticMarkup(
      createElement(IllustrationViewer, {
        illustration: { src: "", alt: "No plate supplied", artworkState: "unavailable" },
      }),
    )
    expect(html).toContain("Artwork unavailable")
    expect(html).not.toContain("<img")
  })
})

describe("chapter rendering", () => {
  it("renders a chapter card with explicit draft status text", () => {
    const html = renderToStaticMarkup(
      createElement(ChapterCard, { chapter: ATLAS_CHAPTERS[0] }),
    )
    expect(html).toContain("The Master Timeline")
    expect(html).toContain("Author-approved — publication under HOLD") // FINAL-012 §4: artwork verification closed; publication authorisation still withheld
    expect(html).toContain('href="/biblical-atlas/master-timeline"')
  })

  it("renders teaching sections with anchored ids and further reading", () => {
    const chapter = getChapterBySlug("priesthood")!
    const extended = chapter.teachingSections.find((s) => (s.furtherReading ?? []).length > 0)!
    const html = renderToStaticMarkup(
      createElement(TeachingSection, { section: extended, index: 6 }),
    )
    expect(html).toContain('id="atlas-section-6"')
    expect(html).toContain("Further reading:")
    expect(html).toContain("(KJV)")
  })

  it("renders progression diagrams as accessible ordered lists", () => {
    const progression = getChapterBySlug("master-timeline")!.progressions[0]
    const html = renderToStaticMarkup(createElement(ProgressionDiagram, { progression }))
    expect(html).toContain("<ol")
    expect(html).toContain("Creation")
    expect(html).toContain("New creation")
    expect(html).toContain('aria-hidden="true"')
  })

  it("renders plates with state badge and caption, flagged while unverified", () => {
    const plate = getChapterBySlug("promised-seed")!.illustrations[0]
    const html = renderToStaticMarkup(createElement(IllustrationViewer, { illustration: plate }))
    expect(html).toContain("Artwork: approved")
    expect(html).not.toContain("not for public exposure until verified")
    expect(html).toContain('src="/api/biblical-atlas/artwork/image12_v2.png"')
    expect(html).toContain("alt=")
  })

  it("renders contents navigation and practice sections", () => {
    const contents = renderToStaticMarkup(
      createElement(ChapterContents, { headings: ["Melchizedek", "Group discussion"] }),
    )
    expect(contents).toContain('href="#atlas-section-0"')
    expect(contents).toContain('aria-label="Chapter contents"')
    const empty = renderToStaticMarkup(createElement(KeyTruths, { truths: [] }))
    expect(empty).toBe("")
  })

  it("renders comparison tables accessibly when data exists", () => {
    const html = renderToStaticMarkup(
      createElement(ComparisonTable, {
        table: { title: "Shadow and substance", headers: ["Shadow", "Substance"], rows: [["Covering", "Taking away"]] },
      }),
    )
    expect(html).toContain("<caption>Shadow and substance</caption>")
    expect(html).toContain('scope="col"')
    expect(html).toContain("<td>Covering</td>")
  })
})

describe("navigation", () => {
  it("provides previous/next across the whole sequence with correct ends", () => {
    expect(getAdjacentChapters("master-timeline").previous).toBeUndefined()
    expect(getAdjacentChapters("master-timeline").next?.slug).toBe("promised-seed")
    expect(getAdjacentChapters("jesus-christ-the-centre").next).toBeUndefined()
    expect(getAdjacentChapters("jesus-christ-the-centre").previous?.slug).toBe("paradise-restored")
    for (const chapter of ATLAS_CHAPTERS.slice(1, -1)) {
      const { previous, next } = getAdjacentChapters(chapter.slug)
      expect(previous?.sequence).toBe(chapter.sequence - 1)
      expect(next?.sequence).toBe(chapter.sequence + 1)
    }
  })

  it("resolves invalid slugs to nothing (routes 404)", () => {
    expect(getChapterBySlug("")).toBeUndefined()
    expect(getChapterBySlug("genesis-1")).toBeUndefined()
    expect(getChapterBySlug("../admin")).toBeUndefined()
    expect(getAdjacentChapters("nope")).toEqual({ previous: undefined, next: undefined })
  })
})

describe("resource availability", () => {
  it("keeps manifest links honest — available only with real hrefs, unavailable only with notes", () => {
    for (const resource of ATLAS_RESOURCE_MANIFEST) {
      if (resource.status === "available") {
        expect(resource.href, resource.id).toBeTruthy()
      } else {
        expect(resource.href, resource.id).toBeNull()
        expect(resource.note?.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it("only exposes real external manuscript links", () => {
    for (const chapter of ATLAS_CHAPTERS) {
      for (const resource of chapter.externalResources) {
        expect(resource.href).toMatch(/^https:\/\//)
        expect(resource.title.trim().length).toBeGreaterThan(0)
      }
    }
  })
})
