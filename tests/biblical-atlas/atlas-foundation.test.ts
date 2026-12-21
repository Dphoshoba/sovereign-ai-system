import { describe, expect, it } from "vitest"
import { atlasChapterBlockReason, isAtlasChapterPubliclyAvailable } from "../../lib/biblical-atlas/publication-guard"
import {
  ATLAS_CHAPTERS,
  ATLAS_RESOURCE_MANIFEST,
  getAdjacentChapters,
  getChapterBySlug,
} from "../../lib/biblical-atlas/registry"
import {
  ATLAS_COLORS,
  ATLAS_TEXT_PAIRS,
  contrastRatio,
  WCAG_AA_NORMAL_TEXT,
} from "../../lib/biblical-atlas/theme"
import type { AtlasChapter } from "../../lib/biblical-atlas/types"
import { validateAtlasChapter, validateAtlasRegistry } from "../../lib/biblical-atlas/validation"

/** Canonical slugs exactly as specified in EV-ATLAS-01 §4, in order. */
const CANONICAL_SLUGS = [
  "master-timeline",
  "promised-seed",
  "covenants-of-god",
  "the-blood",
  "priesthood",
  "dwelling-of-god",
  "salvation",
  "kingdom-of-god",
  "paradise-restored",
  "jesus-christ-the-centre",
]

function approvedFixture(): AtlasChapter {
  const chapter = structuredClone(ATLAS_CHAPTERS[0])
  chapter.review.editorial = {
    status: "approved",
    approvedBy: "director@echoesandvisions.test",
    approvedAt: "2026-12-16T00:00:00.000Z",
    note: "Fixture approval for guard tests.",
  }
  chapter.review.scripture = {
    status: "verified",
    verifiedBy: "editor@echoesandvisions.test",
    verifiedAt: "2026-12-16T00:00:00.000Z",
  }
  // Chapters now carry an imported plate; a fully approved fixture must also
  // carry completed artwork review and verified plate state.
  chapter.review.artwork = {
    status: "verified",
    verifiedBy: "editor@echoesandvisions.test",
    verifiedAt: "2026-12-16T00:00:00.000Z",
  }
  for (const illustration of chapter.illustrations) {
    illustration.artworkState = "verified"
  }
  chapter.teachingSections = [{ heading: "Fixture section", body: "Test content." }]
  return chapter
}

describe("canonical chapter registry", () => {
  it("contains exactly the ten canonical chapters in order", () => {
    expect(ATLAS_CHAPTERS).toHaveLength(10)
    expect(ATLAS_CHAPTERS.map((c) => c.slug)).toEqual(CANONICAL_SLUGS)
    expect(ATLAS_CHAPTERS.map((c) => c.sequence)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })

  it("has unique ids and unique slugs", () => {
    expect(new Set(ATLAS_CHAPTERS.map((c) => c.id)).size).toBe(10)
    expect(new Set(ATLAS_CHAPTERS.map((c) => c.slug)).size).toBe(10)
  })

  it("passes registry validation as shipped", () => {
    expect(validateAtlasRegistry(ATLAS_CHAPTERS)).toEqual([])
  })

  it("carries authorial approval with identity — distinct from publication authorisation (FINAL-009 reconciliation)", () => {
    for (const chapter of ATLAS_CHAPTERS) {
      // C.1–C.12 theological acceptance (FINAL-005 §1), recorded with identity.
      expect(chapter.review.editorial.status).toBe("approved")
      expect(chapter.review.editorial.approvedBy).toBe("David George")
      expect(chapter.review.editorial.approvedAt).toBeTruthy()
      expect(chapter.review.scripture.status).toBe("verified")
      // Artwork verification is derived from plate states — never asserted wholesale.
      const allPlatesApproved =
        chapter.illustrations.length > 0 &&
        chapter.illustrations.every(
          (i) => i.artworkState === "approved" || i.artworkState === "verified",
        )
      expect(chapter.review.artwork.status === "verified", chapter.slug).toBe(allPlatesApproved)
      // Publication authorisation is withheld (HOLD): no resource is publication-eligible
      // and the whole atlas stays behind the editor gate regardless of these states.
    }
    // Chapters whose plates have OPEN correction-register entries (4/7/8/9) or an
    // unverified plate (image2) stay blocked — fail-closed.
    const blocked = ATLAS_CHAPTERS.filter((c) => !isAtlasChapterPubliclyAvailable(c)).map(
      (c) => c.slug,
    )
    expect(blocked).toEqual([
      "master-timeline", // plate 01 KEY DISTINCTIONS clause commissioned (FINAL-011 §1)
      "kingdom-of-god", // plate 08 wording replacement commissioned (FINAL-011 §1)
    ])
  })

  it("resolves chapters by slug and adjacency", () => {
    expect(getChapterBySlug("the-blood")?.sequence).toBe(4)
    expect(getChapterBySlug("not-a-chapter")).toBeUndefined()
    const { previous, next } = getAdjacentChapters("master-timeline")
    expect(previous).toBeUndefined()
    expect(next?.slug).toBe("promised-seed")
  })
})

describe("registry validation rejects invalid entries", () => {
  it("rejects duplicate slugs and ids", () => {
    const chapters = structuredClone([...ATLAS_CHAPTERS])
    chapters[1].slug = chapters[0].slug
    chapters[1].id = chapters[0].id
    const problems = validateAtlasRegistry(chapters)
    expect(problems.some((p) => p.includes("Duplicate chapter slug"))).toBe(true)
    expect(problems.some((p) => p.includes("Duplicate chapter id"))).toBe(true)
  })

  it("rejects malformed slugs and sequence gaps", () => {
    const chapter = structuredClone(ATLAS_CHAPTERS[0])
    chapter.slug = "Not A Slug"
    chapter.sequence = 0.5
    const problems = validateAtlasChapter(chapter)
    expect(problems.some((p) => p.includes("not lower-case kebab"))).toBe(true)
    expect(problems.some((p) => p.includes("sequence"))).toBe(true)
  })

  it("rejects approval or verification without identity and timestamp", () => {
    const chapter = approvedFixture()
    chapter.review.editorial.approvedBy = null
    chapter.review.scripture.verifiedAt = null
    const problems = validateAtlasChapter(chapter)
    expect(problems.some((p) => p.includes("editorial approval"))).toBe(true)
    expect(problems.some((p) => p.includes("scripture verification"))).toBe(true)
  })

  it("rejects illustrations without alt text", () => {
    const chapter = approvedFixture()
    chapter.illustrations = [{ src: "/atlas/test.png", alt: "", artworkState: "pending-review" }]
    expect(validateAtlasChapter(chapter).some((p) => p.includes("alt text"))).toBe(true)
  })

  it("rejects broken resource states and unknown related chapters", () => {
    const chapter = approvedFixture()
    chapter.resources = [
      { id: "r1", title: "No link", kind: "document", href: null, status: "available" },
      { id: "r2", title: "Ghost link", kind: "document", href: "/nope.pdf", status: "unavailable" },
      { id: "r3", title: "Silent gap", kind: "document", href: null, status: "unavailable" },
    ]
    chapter.relatedChapterIds = ["does-not-exist"]
    const problems = validateAtlasChapter(chapter)
    expect(problems.some((p) => p.includes("r1"))).toBe(true)
    expect(problems.some((p) => p.includes("r2"))).toBe(true)
    expect(problems.some((p) => p.includes("r3"))).toBe(true)
    expect(validateAtlasRegistry([chapter, ...ATLAS_CHAPTERS.slice(1)])
      .some((p) => p.includes("unknown related chapter"))).toBe(true)
  })
})

describe("fail-closed publication guard", () => {
  it("blocks every chapter lacking artwork verification, with a reason", () => {
    for (const chapter of ATLAS_CHAPTERS) {
      const reason = atlasChapterBlockReason(chapter)
      if (chapter.review.artwork.status === "verified") {
        expect(reason, chapter.slug).toBeNull()
      } else {
        expect(reason, chapter.slug).toMatch(/Artwork verification/)
      }
    }
  })

  it("allows a fully approved, verified chapter with real content", () => {
    expect(atlasChapterBlockReason(approvedFixture())).toBeNull()
  })

  it("blocks when scripture verification is missing or failed", () => {
    const missing = approvedFixture()
    missing.review.scripture = { status: "unverified", verifiedBy: null, verifiedAt: null }
    expect(atlasChapterBlockReason(missing)).toMatch(/Scripture verification/)

    const failed = approvedFixture()
    failed.review.scripture = { status: "failed", verifiedBy: "e@e.test", verifiedAt: "2026-12-16T00:00:00.000Z" }
    expect(atlasChapterBlockReason(failed)).toMatch(/failed/)
  })

  it("blocks illustrated chapters without artwork verification", () => {
    const chapter = approvedFixture()
    chapter.review.artwork = { status: "unverified", verifiedBy: null, verifiedAt: null }
    chapter.illustrations = [{ src: "/atlas/tabernacle.png", alt: "The tabernacle in the wilderness.", artworkState: "verified" }]
    expect(atlasChapterBlockReason(chapter)).toMatch(/Artwork verification/)
    chapter.review.artwork = { status: "verified", verifiedBy: "e@e.test", verifiedAt: "2026-12-16T00:00:00.000Z" }
    expect(atlasChapterBlockReason(chapter)).toBeNull()
  })

  it("blocks plates whose artwork state is short of verified, even with artwork review verified", () => {
    const chapter = approvedFixture()
    chapter.review.artwork = { status: "verified", verifiedBy: "e@e.test", verifiedAt: "2026-12-16T00:00:00.000Z" }
    chapter.illustrations = [{ src: "/api/biblical-atlas/artwork/image12.jpg", alt: "Atlas plate.", plate: "Atlas plate 02", artworkState: "corrections-required" }]
    expect(atlasChapterBlockReason(chapter)).toMatch(/corrections-required/)
    chapter.illustrations[0].artworkState = "approved"
    expect(atlasChapterBlockReason(chapter)).toBeNull()
  })

  it("never publishes placeholder chapters", () => {
    const chapter = approvedFixture()
    chapter.teachingSections = []
    expect(atlasChapterBlockReason(chapter)).toMatch(/no teaching content/)
  })
})

describe("resource manifest", () => {
  it("keeps statuses honest — no broken links, unavailable entries carry notes (EV-ATLAS-05)", () => {
    expect(ATLAS_RESOURCE_MANIFEST.length).toBeGreaterThan(0)
    for (const resource of ATLAS_RESOURCE_MANIFEST) {
      expect(resource.note?.trim().length, resource.id).toBeGreaterThan(0)
      if (resource.status === "available") {
        expect(resource.href, resource.id).toMatch(/^\/biblical-atlas\//)
      } else {
        expect(resource.href, resource.id).toBeNull()
      }
    }
  })

  it("keeps the scripture index unavailable until verification completes", () => {
    const index = ATLAS_RESOURCE_MANIFEST.find((r) => r.id === "atlas-scripture-index")!
    expect(index.status).toBe("unavailable")
    expect(index.href).toBeNull()
  })
})

describe("WCAG AA contrast pairings", () => {
  it("approves only pairings that pass AA for normal text", () => {
    for (const pair of ATLAS_TEXT_PAIRS) {
      const ratio = contrastRatio(pair.foreground, pair.background)
      expect(ratio, `${pair.name}: ${pair.foreground} on ${pair.background}`).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT)
    }
  })

  it("documents why gold is never text on cream", () => {
    expect(contrastRatio(ATLAS_COLORS.gold, ATLAS_COLORS.cream)).toBeLessThan(WCAG_AA_NORMAL_TEXT)
  })

  it("computes a known ratio (black on white = 21)", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 0)
  })
})
