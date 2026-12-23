import { existsSync } from "node:fs"
import { join } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { createElement } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import ChapterCard from "../../components/biblical-atlas/ChapterCard"
import ChapterPageBody from "../../components/biblical-atlas/ChapterPageBody"
import LearnDraftBanner from "../../components/biblical-atlas/LearnDraftBanner"
import { STUDY_PATHWAYS } from "../../content/biblical-atlas/pathways"
import { ATLAS_TIMELINE, getThemeExplorer } from "../../lib/biblical-atlas/explorer"
import {
  LEARN_SURFACES,
  isLearnSurfacePublic,
  isPublicLaunchActive,
} from "../../lib/biblical-atlas/public-launch"
import { ATLAS_CHAPTERS, getChapterBySlug } from "../../lib/biblical-atlas/registry"
import { buildScriptureIndex, scriptureBookOf } from "../../lib/biblical-atlas/scripture-index"

const LEARN_STATIC_ROUTES = new Set([
  "timeline",
  "genealogies",
  "covenants",
  "gallery",
  "search",
  "pathways",
  "explore",
])

/** Every /learn href must resolve to a real surface: static route, chapter slug, or explorer id. */
function expectLearnHrefResolves(href: string) {
  expect(href.startsWith("/learn/"), `href must be inside /learn: ${href}`).toBe(true)
  const rest = href.slice("/learn/".length).split("#")[0]
  if (rest.startsWith("explore/")) {
    const id = rest.slice("explore/".length)
    expect(getThemeExplorer(id), `explorer must exist: ${id}`).toBeDefined()
    return
  }
  if (LEARN_STATIC_ROUTES.has(rest)) return
  expect(getChapterBySlug(rest), `chapter slug must exist: ${rest}`).toBeDefined()
}

describe("M11-02 launch gate — publication stays fail-closed", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("registers exactly the nine free-tier surfaces", () => {
    expect(LEARN_SURFACES.map((s) => s.id)).toEqual([
      "landing",
      "chapters",
      "timeline",
      "genealogies",
      "covenants",
      "explorers",
      "gallery",
      "search",
      "pathways",
    ])
  })

  it("pins publicationEligible:false on EVERY surface (M11 invariant — flip only by written launch authorisation)", () => {
    for (const surface of LEARN_SURFACES) {
      expect(surface.publicationEligible, `surface ${surface.id}`).toBe(false)
    }
  })

  it("keeps every surface gated even with ATLAS_PUBLIC_LAUNCH=true while publicationEligible is false", () => {
    vi.stubEnv("ATLAS_PUBLIC_LAUNCH", "true")
    expect(isPublicLaunchActive()).toBe(true)
    for (const surface of LEARN_SURFACES) {
      expect(isLearnSurfacePublic(surface.id)).toBe(false)
    }
  })

  it("treats a missing or non-'true' ATLAS_PUBLIC_LAUNCH as launch-inactive", () => {
    vi.stubEnv("ATLAS_PUBLIC_LAUNCH", "")
    expect(isPublicLaunchActive()).toBe(false)
    vi.stubEnv("ATLAS_PUBLIC_LAUNCH", "1")
    expect(isPublicLaunchActive()).toBe(false)
  })
})

describe("M11-02 scripture index (derived, never invented)", () => {
  const index = buildScriptureIndex()

  it("indexes references across chapters, timeline, explorers and covenants", () => {
    expect(index.length).toBeGreaterThan(100)
    const hrefs = new Set(index.flatMap((entry) => entry.surfaces.map((s) => s.href.split("#")[0])))
    expect([...hrefs].some((h) => h.startsWith("/learn/explore/"))).toBe(true)
    expect(hrefs.has("/learn/timeline")).toBe(true)
    expect(hrefs.has("/learn/covenants")).toBe(true)
    expect([...hrefs].filter((h) => getChapterBySlug(h.slice("/learn/".length)))).not.toHaveLength(0)
  })

  it("only links to surfaces that exist", () => {
    for (const entry of index) {
      expect(entry.reference.trim().length).toBeGreaterThan(0)
      expect(entry.translation).toBe("KJV")
      for (const surface of entry.surfaces) {
        expectLearnHrefResolves(surface.href)
      }
    }
  })

  it("derives book names for filtering", () => {
    expect(scriptureBookOf("Hebrews 7:22")).toBe("Hebrews")
    expect(scriptureBookOf("1 Kings 8:27")).toBe("1 Kings")
    expect(scriptureBookOf("Genesis 22:13")).toBe("Genesis")
  })
})

describe("M11-02 study pathways integrity", () => {
  it("points every pathway item at a real surface and mirrors registry titles", () => {
    expect(STUDY_PATHWAYS.length).toBeGreaterThanOrEqual(3)
    for (const pathway of STUDY_PATHWAYS) {
      expect(pathway.items.length).toBeGreaterThan(0)
      for (const item of pathway.items) {
        expectLearnHrefResolves(item.href)
        if (item.kind === "chapter") {
          const slug = item.href.slice("/learn/".length)
          const chapter = getChapterBySlug(slug)
          expect(chapter, slug).toBeDefined()
          expect(item.title, `pathway title must carry the registry title for ${slug}`).toContain(
            chapter!.title,
          )
        }
      }
    }
  })

  it("covers all ten chapters in the full-journey pathway, in canonical order", () => {
    const full = STUDY_PATHWAYS.find((p) => p.id === "full-journey")
    expect(full).toBeDefined()
    expect(full!.items.map((i) => i.href)).toEqual(
      ATLAS_CHAPTERS.map((c) => `/learn/${c.slug}`),
    )
  })
})

describe("M11-02 shared components — linkBase and draft banner", () => {
  it("keeps the editor tree on /biblical-atlas by default", () => {
    const markup = renderToStaticMarkup(
      createElement(ChapterCard, { chapter: ATLAS_CHAPTERS[0] }),
    )
    expect(markup).toContain(`href="/biblical-atlas/${ATLAS_CHAPTERS[0].slug}"`)
  })

  it("repoints chapter links to /learn when asked", () => {
    const markup = renderToStaticMarkup(
      createElement(ChapterCard, { chapter: ATLAS_CHAPTERS[0], linkBase: "/learn" }),
    )
    expect(markup).toContain(`href="/learn/${ATLAS_CHAPTERS[0].slug}"`)
    expect(markup).not.toContain("/biblical-atlas/")
  })

  it("renders the chapter body with learn-tree navigation links", () => {
    const chapter = ATLAS_CHAPTERS[ATLAS_CHAPTERS.length - 2] // has related chapters
    const markup = renderToStaticMarkup(
      createElement(ChapterPageBody, { chapter, linkBase: "/learn", failClosedOnBlock: true }),
    )
    expect(markup).toContain(chapter.title)
    expect(markup).toContain('href="/learn/')
    expect(markup).not.toContain('href="/biblical-atlas/')
  })

  it("states the gate condition in the draft banner (never presents as published)", () => {
    const markup = renderToStaticMarkup(createElement(LearnDraftBanner))
    expect(markup).toContain("not publicly available")
    expect(markup).toContain("publicationEligible")
    expect(markup).toContain("HOLD")
  })
})

describe("M11-02 learn tree structure", () => {
  it("ships the gated layout and all nine surface routes", () => {
    const root = join(process.cwd(), "app", "learn")
    const expected = [
      "layout.tsx",
      "page.tsx",
      "[slug]/page.tsx",
      "timeline/page.tsx",
      "genealogies/page.tsx",
      "covenants/page.tsx",
      "explore/page.tsx",
      "explore/[theme]/page.tsx",
      "gallery/page.tsx",
      "search/page.tsx",
      "pathways/page.tsx",
    ]
    for (const rel of expected) {
      expect(existsSync(join(root, rel)), `app/learn/${rel} must exist`).toBe(true)
    }
  })

  it("keeps the learn layout noindex while draft", async () => {
    const src = await import("../../app/learn/layout")
    const robots = (src.metadata as { robots?: { index?: boolean } }).robots
    expect(robots).toEqual({ index: false, follow: false })
  })

  it("timeline remains the pinned nineteen movements (copy reconciled)", () => {
    expect(ATLAS_TIMELINE).toHaveLength(19)
  })
})
