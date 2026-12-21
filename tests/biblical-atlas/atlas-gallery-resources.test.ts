import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import GalleryExplorer, { GalleryLightbox } from "../../components/biblical-atlas/GalleryExplorer"
import ResourceExplorer from "../../components/biblical-atlas/ResourceExplorer"
import { ATLAS_ARTWORK_CORRECTIONS } from "../../content/biblical-atlas/corrections"
import { ATLAS_GALLERY_PLATES } from "../../content/biblical-atlas/gallery"
import {
  ATLAS_INTERACTIVE_TOOLS,
  ATLAS_TEACHING_RESOURCES,
  EPILOGUE_RESOURCE_COLLECTION,
  REGENERATED_V1_RESOURCES,
} from "../../content/biblical-atlas/resources"
import { RESOURCE_FILES, THUMBNAIL_FILES } from "../../content/biblical-atlas/resource-files"
import { REGENERATED_FILES } from "../../content/biblical-atlas/regenerated-files"
import { EPILOGUE_EXPLORER, THEME_EXPLORERS } from "../../lib/biblical-atlas/explorer"
import {
  EPILOGUE_COLLECTION_TITLE,
  RESOURCE_SECTION_ORDER,
  buildEpilogueResourceViews,
  buildGalleryPlates,
  buildResourceViews,
  formatBytes,
} from "../../lib/biblical-atlas/gallery"
import { ATLAS_ARTWORK_INVENTORY, ATLAS_CHAPTERS } from "../../lib/biblical-atlas/registry"
import { resolveResourceDownload } from "../../lib/biblical-atlas/resource-delivery"

const root = process.cwd()
const resourcesRoot = join(root, "content", "biblical-atlas", "resources")
const regeneratedRoot = join(root, "docs", "biblical-atlas", "regenerated-collection", "v1")
const artworkRoot = join(root, "content", "biblical-atlas", "artwork")

const chapterIds = new Set(ATLAS_CHAPTERS.map((c) => c.id))
const views = buildGalleryPlates(ATLAS_CHAPTERS, [...THEME_EXPLORERS, EPILOGUE_EXPLORER])
const resourceViews = buildResourceViews(
  ATLAS_CHAPTERS.map((c) => ({ id: c.id, title: c.title, sequence: c.sequence, slug: c.slug })),
)
const epilogueViews = buildEpilogueResourceViews(
  ATLAS_CHAPTERS.map((c) => ({ id: c.id, title: c.title, sequence: c.sequence, slug: c.slug })),
)

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex")
}

describe("illustration gallery registry integrity (EV-ATLAS-05 §4)", () => {
  it("registers exactly the imported plates plus approved intake plates, joined to the inventory", () => {
    expect(ATLAS_GALLERY_PLATES).toHaveLength(12)
    expect(new Set(ATLAS_GALLERY_PLATES.map((p) => p.file)).size).toBe(12)
    // The gallery serves the current editions (four corrected v2 + plate 06 v3 +
    // unchanged originals + front matter + R8 master); the inventory additionally
    // preserves every superseded edition (FINAL-002 §3: editions never overwritten).
    const superseded = ["image12.jpg", "image13.jpg", "image15.jpg", "image16.jpg", "image17.jpg", "image16_v2.png", "image1.png", "image18.jpg"]
    for (const file of ATLAS_GALLERY_PLATES.map((p) => p.file)) {
      expect(ATLAS_ARTWORK_INVENTORY.some((a) => a.file === file), file).toBe(true)
    }
    expect(
      [...ATLAS_GALLERY_PLATES.map((p) => p.file), ...superseded].sort(),
    ).toEqual(ATLAS_ARTWORK_INVENTORY.map((a) => a.file).sort())
  })

  it("joins every plate to a chapter, front-matter or explorer record (single source of truth)", () => {
    expect(views).toHaveLength(12)
    const frontMatter = views.filter((v) => v.plateId === null)
    expect(frontMatter).toHaveLength(1)
    expect(frontMatter[0].file).toBe("image1_v2.png")
    for (const view of views) {
      expect(view.caption.length, view.file).toBeGreaterThan(20)
      expect(view.alt.length, view.file).toBeGreaterThan(20)
      expect(["unavailable", "imported", "pending-review", "corrections-required", "verified", "approved"], view.file).toContain(view.artworkState)
      if (view.plateId) {
        expect(view.chapterSlug ?? view.explorerId, view.file).toBeTruthy()
        if (view.chapterSlug) {
          expect(view.chapterTitle!.length, view.file).toBeGreaterThan(3)
        }
      }
    }
    // Plates 01-10 map to chapters 01-10 in order (explorer-owned plates excluded).
    const plated = views
      .filter((v) => v.plateId !== null && v.chapterSlug !== null)
      .sort((a, b) => a.plateId!.localeCompare(b.plateId!))
    expect(plated.map((v) => v.chapterSequence)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })

  it("throws on dangling joins rather than rendering broken gallery entries", () => {
    expect(() => buildGalleryPlates([])).toThrow(/unknown chapter/)
    const broken = ATLAS_CHAPTERS.map((c) => ({ ...c, illustrations: [] }))
    expect(() => buildGalleryPlates(broken.slice(1))).toThrow()
  })

  it("records dimensions, format, classification and draft status for every plate", () => {
    for (const plate of ATLAS_GALLERY_PLATES) {
      expect(plate.widthPx, plate.file).toBeGreaterThan(100)
      expect(plate.heightPx, plate.file).toBeGreaterThan(100)
      expect(plate.format, plate.file).toBe(plate.file.endsWith(".png") ? "png" : "jpeg")
      expect(["explicit-scripture", "theological-interpretation", "traditional-interpretation", "illustrative-typology", "practical-application"], plate.file).toContain(plate.theologicalClassification)
      if (plate.file === "epilogue-panorama-rod-dove_v1.png") {
        // R8 authorial acceptance (David George, 2026-12-18): the supplied master is registered approved.
        expect(plate.editorialStatus).toBe("approved")
        expect(plate.artworkVerification).toBe("approved")
        expect(plate.provenance).toContain("1d58439bd3919e1b")
        continue
      }
      if (/_v[23]\.png$/.test(plate.file)) {
        // FINAL-002 §3 intake (2026-12-19) + FINAL-005 §3 plate 06 v3 (2026-12-20):
        // corrected editions inspected + accepted.
        expect(plate.editorialStatus, plate.file).toBe("approved")
        expect(plate.artworkVerification, plate.file).toBe("approved")
        if (plate.file === "image16_v3.png") {
          expect(plate.provenance, plate.file).toContain("06_The_Dwelling_of_God_v3.png")
        } else if (plate.file === "image18_v2.png") {
          expect(plate.provenance, plate.file).toContain("08_The_Kingdom_of_God_v2.png")
        } else if (plate.file === "image1_v2.png") {
          expect(plate.provenance, plate.file).toContain("Front_Matter_Master_Timeline_Rapture_v2.png")
        } else {
          expect(plate.provenance, plate.file).toContain("EV_Atlas_Corrected_Artwork_Candidates.zip")
        }
        continue
      }
      if (plate.file === "image1_v2.png") {
        // FINAL-012 front-matter v2 intake; original image1.png preserved in the inventory.
        expect(plate.editorialStatus).toBe("approved")
        expect(plate.artworkVerification).toBe("approved")
        expect(plate.provenance).toContain("817fefbd644f4cac")
        continue
      }
      expect(plate.editorialStatus).toBe("draft")
      expect(plate.artworkVerification).toBe("unverified")
      expect(plate.provenance).toContain("aa2a5eda30489a46")
      for (const reference of plate.scriptures) {
        expect(reference.translation).toBe("KJV")
      }
    }
  })

  it("keeps explicit version relationships and never overwrites originals", () => {
    const front = ATLAS_GALLERY_PLATES.find((p) => p.file === "image1_v2.png")!
    const plate01 = ATLAS_GALLERY_PLATES.find((p) => p.file === "image2.png")!
    expect(front.versionRelations.join(" ")).toContain("image2.png")
    expect(plate01.versionRelations.join(" ")).toContain("image1.png")
    for (const plate of ATLAS_GALLERY_PLATES) {
      expect(plate.versionRelations.length, plate.file).toBeGreaterThan(0)
    }
    expect(ATLAS_GALLERY_PLATES.some((p) => p.versionRelations.join(" ").includes("never overwritten"))).toBe(true)
    // All timeline editions still exist as distinct bytes (originals never overwritten).
    expect(views.find((v) => v.file === "image1_v2.png")!.sha256).not.toBe(
      views.find((v) => v.file === "image2.png")!.sha256,
    )
  })

  it("generated thumbnails exist on disk, are listed, and reuse the protected route", () => {
    expect(THUMBNAIL_FILES).toHaveLength(20)
    for (const thumb of THUMBNAIL_FILES) {
      expect(thumb.file).toMatch(/^thumb_(image\d+|[a-z0-9-]+_v\d+)\.jpg$/)
      const path = join(artworkRoot, thumb.file)
      expect(sha256(path), thumb.file).toBe(thumb.sha256)
      expect(thumb.bytes).toBeLessThan(200_000) // §13: listings never load full-resolution art
    }
    for (const plate of ATLAS_GALLERY_PLATES) {
      expect(plate.thumbnailFile).toBe(`thumb_${plate.file.replace(/\.(png|jpg)$/, "")}.jpg`)
      expect(THUMBNAIL_FILES.some((t) => t.file === plate.thumbnailFile), plate.thumbnailFile).toBe(true)
    }
    for (const view of views) {
      expect(view.thumbnailSrc).toBe(`/api/biblical-atlas/artwork/${view.thumbnailSrc.split("/").pop()}`)
      expect(view.src).toMatch(/^\/api\/biblical-atlas\/artwork\/(image|epilogue-)/)
    }
  })
})

describe("artwork correction register (EV-ATLAS-05 §6)", () => {
  it("consolidates all ten required issue areas with resolvable assets", () => {
    expect(ATLAS_ARTWORK_CORRECTIONS).toHaveLength(10)
    expect(new Set(ATLAS_ARTWORK_CORRECTIONS.map((c) => c.id)).size).toBe(10)
    const inventoryFiles = new Set(ATLAS_ARTWORK_INVENTORY.map((a) => a.file))
    const thumbFiles = new Set(THUMBNAIL_FILES.map((t) => t.file))
    for (const correction of ATLAS_ARTWORK_CORRECTIONS) {
      expect(correction.assetFiles.length, correction.id).toBeGreaterThan(0)
      for (const asset of correction.assetFiles) {
        expect(inventoryFiles.has(asset) || thumbFiles.has(asset), `${correction.id}→${asset}`).toBe(true)
      }
      expect(correction.requiredCorrection.length, correction.id).toBeGreaterThan(20)
      expect(correction.source.length, correction.id).toBeGreaterThan(5)
    }
    const issues = ATLAS_ARTWORK_CORRECTIONS.map((c) => `${c.issue} ${c.requiredCorrection}`.toLowerCase()).join(" ")
    for (const keyword of ["chromosome", "luke", "moses", "ram", "veil", "temple", "sovereignty", "sun", "sacrifice", "lettering"]) {
      expect(issues, keyword).toContain(keyword)
    }
  })

  it("assigns the designated reviewer and approves nothing automatically", () => {
    // Corrections closed by recorded authorial decisions only, never automatically:
    // 2026-12-19 corrected-edition intake (FINAL-002 §3), 2026-12-20 plate 06 v3
    // (FINAL-006 §1) and E.5 front-matter acceptance (FINAL-005 §2).
    const intakeVerified = new Set([
      "corr-chromosome-claims",
      "corr-luke-traditional-reading",
      "corr-moses-aaron-offices",
      "corr-anchor-within-veil",
      "corr-temple-fixed-sanctuary",
      "corr-front-lettering-review",
      "corr-ram-not-lamb", // FINAL-011 §1 accepted
      "corr-sun-moon-no-need", // FINAL-011 §1 verified
      "corr-perfect-sacrifice-distinction", // FINAL-011 §1 verified
      "corr-sovereignty-never-lost", // FINAL-012 §2–4 corrected edition intaken + verified
    ])
    for (const correction of ATLAS_ARTWORK_CORRECTIONS) {
      expect(correction.responsibleReviewer, correction.id).toContain("David George")
      expect(correction.responsibleReviewer, correction.id).toContain("confirmed by EV-ATLAS-06R-AUTH-001")
      expect(correction.responsibleReviewer, correction.id).toContain("not approval")
      expect(correction.verificationStatus, correction.id).toBe(
        intakeVerified.has(correction.id) ? "verified" : "open",
      )
    }
    // Plates with OPEN corrections are never verified/approved.
    for (const plate of ATLAS_GALLERY_PLATES) {
      if (plate.correctionIds.length > 0) {
        for (const id of plate.correctionIds) {
          expect(ATLAS_ARTWORK_CORRECTIONS.some((c) => c.id === id), id).toBe(true)
        }
        const openIds = plate.correctionIds.filter((id) => !intakeVerified.has(id))
        if (openIds.length > 0) {
          const view = views.find((v) => v.file === plate.file)!
          expect(["verified", "approved"], plate.file).not.toContain(view.artworkState)
        }
      }
    }
  })
})

describe("teaching resource registry (EV-ATLAS-05 §7)", () => {
  const all = [...ATLAS_TEACHING_RESOURCES, ...ATLAS_INTERACTIVE_TOOLS, ...EPILOGUE_RESOURCE_COLLECTION.resources]

  it("has unique ids, valid states, and draft governance everywhere", () => {
    expect(new Set(all.map((r) => r.id)).size).toBe(all.length)
    for (const resource of all) {
      expect(RESOURCE_SECTION_ORDER, resource.id).toContain(resource.category)
      expect(["missing", "imported", "pending-review", "approved", "superseded"], resource.id).toContain(resource.availability)
      // Authorial approval recorded for supplied/approved resources; missing
      // deliverables honestly stay draft. Publication authorisation is NEVER
      // granted here — publicationEligible stays false under the HOLD.
      expect(resource.editorialStatus, resource.id).toBe(
        resource.availability === "missing" ? "draft" : "approved",
      )
      expect(resource.publicationEligible, resource.id).toBe(false)
      expect(resource.provenance.length, resource.id).toBeGreaterThan(20)
      if (resource.availability === "missing") {
        expect(resource.fileId, resource.id).toBeNull()
        expect(resource.appHref, resource.id).toBeNull()
        expect(resource.note?.trim().length, resource.id).toBeGreaterThan(10)
      }
      for (const id of resource.relatedChapterIds) {
        expect(chapterIds.has(id), `${resource.id}→${id}`).toBe(true)
      }
    }
  })

  it("claims a file only with verified bytes — checksums re-checked against disk", () => {
    let fileBacked = 0
    for (const resource of ATLAS_TEACHING_RESOURCES) {
      if (!resource.fileId) continue
      fileBacked += 1
      const facts = RESOURCE_FILES[resource.fileId]
      expect(facts, resource.fileId).toBeDefined()
      const path = join(resourcesRoot, facts.path)
      expect(sha256(path), resource.fileId).toBe(facts.sha256)
      const stat = readFileSync(path)
      expect(stat.length, resource.fileId).toBe(facts.bytes)
    }
    expect(fileBacked).toBe(29) // 9 top-level + 10 posters + 10 presentations
    expect(Object.keys(RESOURCE_FILES)).toHaveLength(29)
  })

  it("never renders broken download links — href exists only with verified bytes", () => {
    for (const view of [...resourceViews, ...epilogueViews]) {
      if (view.downloadHref) {
        expect(view.downloadHref).toBe(`/api/biblical-atlas/resources/${view.id}`)
        expect(view.bytes).toBeGreaterThan(0)
        expect(view.format).toMatch(/^(DOCX|PDF|PPTX|ZIP|MD|JSON)$/)
      }
      if (view.availability === "missing") {
        expect(view.downloadHref, view.id).toBeNull()
        expect(view.appHref, view.id).toBeNull()
      }
    }
  })

  it("associates individual posters and presentations with the right chapters", () => {
    for (let i = 1; i <= 10; i++) {
      const n = String(i).padStart(2, "0")
      const poster = ATLAS_TEACHING_RESOURCES.find((r) => r.id === `res-poster-${n}`)!
      const presentation = ATLAS_TEACHING_RESOURCES.find((r) => r.id === `res-presentation-${n}`)!
      expect(poster.relatedChapterIds).toEqual([ATLAS_CHAPTERS[i - 1].id])
      expect(presentation.relatedChapterIds).toEqual([ATLAS_CHAPTERS[i - 1].id])
      expect(poster.category).toBe("chapter-resources")
    }
  })

  it("registers the epilogue collection separately without touching the ten-chapter registry", () => {
    expect(EPILOGUE_COLLECTION_TITLE).toBe(
      "The Rod of His Strength — From Heavenly Zion to the Nations of the Earth",
    )
    expect(ATLAS_CHAPTERS).toHaveLength(10)
    const canonicalIds = new Set(ATLAS_TEACHING_RESOURCES.map((r) => r.id))
    for (const resource of EPILOGUE_RESOURCE_COLLECTION.resources) {
      expect(canonicalIds.has(resource.id), resource.id).toBe(false)
      expect(resource.category).toBe("epilogue-resources")
    }
    expect(EPILOGUE_RESOURCE_COLLECTION.resources).toHaveLength(6)
    // Only actually supplied deliverables carry links: the in-app diagram.
    const available = EPILOGUE_RESOURCE_COLLECTION.resources.filter((r) => r.appHref || r.fileId)
    expect(available.map((r) => r.id).sort()).toEqual([
      "res-epilogue-diagram",
      "res-epilogue-manuscript",
      "res-epilogue-poster",
      "res-epilogue-pptx",
    ])
    expect(available.find((r) => r.id === "res-epilogue-diagram")!.appHref).toBe(
      "/biblical-atlas/explore/rod-of-his-strength",
    )
    expect(EPILOGUE_RESOURCE_COLLECTION.resources.filter((r) => r.availability === "missing")).toHaveLength(2) // illustration (artwork route) + documentary
  })

  it("records duplicate sources honestly, registered once", () => {
    const master = ATLAS_TEACHING_RESOURCES.find((r) => r.id === "res-master-pptx")!
    expect(master.provenance).toContain("Biblical_Teaching_Atlas_108_Slides.pptx")
    expect(master.provenance).toContain("registered once")
    const atlasPdf = ATLAS_TEACHING_RESOURCES.find((r) => r.id === "res-teaching-atlas-pdf")!
    expect(atlasPdf.provenance).toContain("(1).pdf")
  })

  it("formats byte sizes for display", () => {
    expect(formatBytes(512)).toBe("512 B")
    expect(formatBytes(43724)).toBe("43 KB")
    expect(formatBytes(14268428)).toBe("13.6 MB")
  })
})

describe("protected resource delivery resolver (EV-ATLAS-05 §9, EV-ATLAS-06 seam fix)", () => {
  it("resolves registry ids through the full allowlist chain", () => {
    const cases: [string, string, string][] = [
      ["res-master-docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "From_Creation_to_Eternity_Revised_Master.docx"],
      ["res-workbook-pdf", "application/pdf", "From_Creation_to_Eternity_Workbook.pdf"],
      ["res-master-pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "From_Creation_to_Eternity_Teaching_Series.pptx"],
      ["res-ten-posters-zip", "application/zip", "Echoes_and_Visions_Ten_Posters.zip"],
      ["res-poster-01", "application/pdf", "01_The_Master_Timeline.pdf"],
    ]
    for (const [id, contentType, filename] of cases) {
      const resolved = resolveResourceDownload(id, resourcesRoot, regeneratedRoot)
      expect(resolved, id).not.toBeNull()
      expect(resolved!.contentType, id).toBe(contentType)
      expect(resolved!.downloadFilename, id).toBe(filename)
      expect(resolved!.absolutePath.startsWith(resourcesRoot), id).toBe(true)
    }
    // Every registry entry with verified bytes resolves (the rendered hrefs work).
    for (const resource of ATLAS_TEACHING_RESOURCES) {
      if (resource.fileId) {
        expect(resolveResourceDownload(resource.id, resourcesRoot, regeneratedRoot), resource.id).not.toBeNull()
      }
    }
  })

  it("delivers the reconciled regenerated collection v1 through the protected route (FINAL-010 §3)", () => {
    // Every regenerated registry entry resolves against the collection root.
    for (const resource of REGENERATED_V1_RESOURCES) {
      const resolved = resolveResourceDownload(resource.id, resourcesRoot, regeneratedRoot)
      expect(resolved, resource.id).not.toBeNull()
      expect(resolved!.absolutePath.startsWith(regeneratedRoot), resource.id).toBe(true)
      expect(resolved.downloadFilename).toMatch(/^[\w .()-]+$/)
    }
    // Reconciliation pin: the generated facts equal MANIFEST.json exactly.
    const manifest = JSON.parse(
      readFileSync(join(regeneratedRoot, "MANIFEST.json"), "utf8"),
    ) as { files: Record<string, { sha256: string; bytes: number }> }
    expect(Object.keys(REGENERATED_FILES)).toHaveLength(Object.keys(manifest.files).length)
    for (const [fileId, facts] of Object.entries(REGENERATED_FILES)) {
      const rec = manifest.files[facts.path]
      expect(rec, fileId).toBeDefined()
      expect(facts.sha256, fileId).toBe(rec.sha256)
      expect(facts.bytes, fileId).toBe(rec.bytes)
    }
    // The epilogue deliverables that were "missing" now carry real bytes.
    for (const id of ["res-epilogue-manuscript", "res-epilogue-poster", "res-epilogue-pptx"]) {
      expect(resolveResourceDownload(id, resourcesRoot, regeneratedRoot), id).not.toBeNull()
    }
    // Traversal guard holds on the second root too.
    expect(
      resolveResourceDownload("regen-master-manuscript-revised-v1/../../.env", resourcesRoot, regeneratedRoot),
    ).toBeNull()
  })

  it("rejects unknown ids, raw fact keys, traversal attempts and identifier manipulation", () => {
    for (const bad of [
      "", "nope", "../.env", "..%2F..%2F.env", "res-master-docx/..",
      "../../package.json", "res-poster-01/../../sources.ts", ".env",
      "master-docx", // raw generated fact key is NOT a valid download id (the Phase-05 seam bug)
      "res-epilogue-diagram", // app tool — no bytes
      "MASTER-DOCX",
    ]) {
      expect(resolveResourceDownload(bad, resourcesRoot, regeneratedRoot), bad).toBeNull()
    }
  })

  it("produces only safe download filenames", () => {
    for (const resource of [...ATLAS_TEACHING_RESOURCES, ...REGENERATED_V1_RESOURCES]) {
      if (!resource.fileId) continue
      const resolved = resolveResourceDownload(resource.id, resourcesRoot, regeneratedRoot)!
      expect(resolved.downloadFilename).not.toMatch(/[\\/;"'\r\n]/)
      expect(resolved.downloadFilename).toMatch(/^[\w .()-]+$/)
    }
  })
})

describe("gallery and resource-centre markup (EV-ATLAS-05 §5/§8/§12/§14)", () => {
  it("renders an accessible gallery: labelled filter, lazy thumbnails, dialog, prev/next", () => {
    const html = renderToStaticMarkup(createElement(GalleryExplorer, { plates: views }))
    expect(html).toContain('<label class="atlas-gallery-filter" for="atlas-gallery-chapter">')
    expect(html).toContain("<select")
    expect(html).toContain('value="front-matter"')
    expect(html).toContain("Showing 12 of 12 illustrations")
    expect(html).toContain("<dialog")
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('loading="lazy"')
    // Listings use thumbnails only (§13).
    expect(html).toContain("/api/biblical-atlas/artwork/thumb_")
    expect(html).not.toContain('class="atlas-gallery-thumb" src="/api/biblical-atlas/artwork/image')
    // Every image has meaningful alt text; states are text badges.
    expect((html.match(/<img /g) ?? []).length).toBe(12)
    expect((html.match(/alt="/g) ?? []).length).toBeGreaterThanOrEqual(12)
    expect(html).toContain("Artwork: approved")
    // Closed dialog present; lightbox controls tested via GalleryLightbox below.
    expect(html).toContain('<dialog class="atlas-lightbox" aria-label="Illustration viewer">')
  })

  it("renders the open lightbox with prev/next/close, typeset caption and full plate record", () => {
    const plate = views.find((v) => v.file === "image14.jpg")! // plate 04 — the ram
    const html = renderToStaticMarkup(
      createElement(GalleryLightbox, {
        plate,
        position: 5,
        total: 11,
        onPrev: () => {},
        onNext: () => {},
        onClose: () => {},
      }),
    )
    expect(html).toContain("Previous illustration")
    expect(html).toContain("Next illustration")
    expect(html).toContain("Close full-screen viewer (Esc)")
    expect(html).toContain("5 / 11")
    // Full-resolution source loads only here, never in the grid.
    expect(html).toContain('src="/api/biblical-atlas/artwork/image14.jpg"')
    // Typeset caption is displayed alongside the artwork.
    expect(html).toContain("atlas-lightbox-caption")
    expect(html).toContain("Abraham’s ram (Genesis 22:13)")
    expect(html).toContain("Scripture cited in caption")
    expect(html).toContain("biblegateway.com")
    expect(html).toContain("Versions:")
    expect(html).toContain("never overwritten")
    expect(html).toContain("Open corrections:")
    expect(html).toContain("corr-ram-not-lamb")
    expect(html).toContain("/biblical-atlas/the-blood")
    expect(html).toContain("sha256 4719642a31c6777b")
  })

  it("renders the resource centre: seven sections, search, honest states, labelled downloads", () => {
    const html = renderToStaticMarkup(
      createElement(ResourceExplorer, {
        resources: resourceViews,
        epilogueResources: epilogueViews,
        epilogueTitle: EPILOGUE_COLLECTION_TITLE,
      }),
    )
    expect(html).toContain('type="search"')
    expect(html).toContain("Books and manuscripts")
    expect(html).toContain("Illustrated teaching posters")
    expect(html).toContain("Bible study workbooks")
    expect(html).toContain("PowerPoint presentations")
    expect(html).toContain("Individual chapter resources")
    expect(html).toContain("Interactive teaching tools")
    expect(html).toContain(`Concluding epilogue resources — ${EPILOGUE_COLLECTION_TITLE}`)
    expect(html).toContain('href="/api/biblical-atlas/resources/res-workbook-pdf"')
    expect(html).toContain("13.6 MB") // actual file sizes
    expect(html).toContain("Availability: missing")
    expect(html).toContain("Unavailable —")
    expect(html).toContain("Not supplied as of 2026-12-17") // documentary remains honestly missing
    // Reconciled epilogue editions now render real download anchors (FINAL-010 §3);
    // the still-missing documentary renders none.
    expect(html).toContain('href="/api/biblical-atlas/resources/res-epilogue-manuscript"')
    expect(html).not.toContain('href="/api/biblical-atlas/resources/res-epilogue-documentary"')
    // Accessible download descriptions.
    expect(html).toContain('aria-label="Download Companion Bible Study Workbook (PDF) (PDF, 214 KB) — author-approved, editor access only"')
    expect(html).toContain("Open teaching tool")
  })

  it("keeps every phase-05 surface draft, gated and non-public", () => {
    const layout = readFileSync(join(root, "app/biblical-atlas/layout.tsx"), "utf8")
    expect(layout).toContain('redirect("/login")')
    expect(layout).toContain("canPublishAsEditor")
    expect(layout).toContain("index: false")
    for (const page of ["gallery/page.tsx", "resources/page.tsx"]) {
      const source = readFileSync(join(root, "app/biblical-atlas", page), "utf8")
      expect(source, page).toContain("atlas-draft-banner")
      expect(source, page).toContain("not publicly available")
    }
    const endpoint = readFileSync(
      join(root, "app/api/biblical-atlas/resources/[id]/route.ts"),
      "utf8",
    )
    expect(endpoint).toContain("canPublishAsEditor")
    expect(endpoint).toContain("force-dynamic")
    expect(endpoint).toContain("no-store")
    expect(endpoint).toContain("noindex, nofollow")
    expect(endpoint).toContain("Content-Disposition")
    // The artwork route protection was extended, never weakened.
    const artworkRoute = readFileSync(
      join(root, "app/api/biblical-atlas/artwork/[file]/route.ts"),
      "utf8",
    )
    expect(artworkRoute).toContain("canPublishAsEditor")
    expect(artworkRoute).toContain("ATLAS_ARTWORK_INVENTORY.some")
    expect(artworkRoute).toContain("ATLAS_GALLERY_THUMBNAILS.some")
  })
})
