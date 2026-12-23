/**
 * M12-03 public-education readiness pins:
 *  - the learn navigation exposes exactly the intended surface set (no drift,
 *    no orphaned or missing entry points);
 *  - every learn surface renders the shared nav (customer journey is
 *    navigable from anywhere);
 *  - the free landing links every one of the ten teaching chapters and the
 *    epilogue explorer (meaningful free access preserved, M12-03 §1);
 *  - all launch guards remain closed (belt-and-braces with the M11 pins,
 *    scoped to the M12 candidate).
 */
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { createElement } from "react"
import LearnNav from "../../components/biblical-atlas/LearnNav"
import { ATLAS_CHAPTERS } from "../../lib/biblical-atlas/registry"
import { EPILOGUE_EXPLORER, THEME_EXPLORERS } from "../../lib/biblical-atlas/explorer"
import { LEARN_SURFACES } from "../../lib/biblical-atlas/public-launch"

const root = join(__dirname, "../..")

function pageFiles(): string[] {
  const files: string[] = []
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name === "page.tsx") files.push(full)
    }
  }
  walk(join(root, "app/learn"))
  return files
}

describe("M12-03 learn navigation integrity", () => {
  it("exposes exactly the intended surface set", () => {
    const html = renderToStaticMarkup(createElement(LearnNav))
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
    expect(new Set(hrefs)).toEqual(
      new Set([
        "/learn",
        "/learn#learn-chapters-heading",
        "/learn/timeline",
        "/learn/genealogies",
        "/learn/covenants",
        "/learn/explore",
        "/learn/gallery",
        "/learn/search",
        "/learn/pathways",
        "/", // explicit pathway out to the wider Echoes & Visions site
      ]),
    )
  })

  it("renders the shared nav on every learn surface", () => {
    const pages = pageFiles()
    // 10 page files: landing, [slug] (ten chapters), timeline, genealogies,
    // covenants, explore, explore/[theme], gallery, search, pathways.
    expect(pages.length).toBe(10)
    for (const file of pages) {
      const src = readFileSync(file, "utf8")
      expect(src, file).toContain("LearnNav")
    }
  })

  it("keeps every chapter and the epilogue reachable for free learning", () => {
    const landing = readFileSync(join(root, "app/learn/page.tsx"), "utf8")
    // The landing renders the chapter registry; pin that the registry is the
    // source (all ten slugs flow through ATLAS_CHAPTERS) and stays complete.
    expect(landing).toContain("ATLAS_CHAPTERS")
    expect(ATLAS_CHAPTERS).toHaveLength(10)
    const slugs = ATLAS_CHAPTERS.map((c) => c.slug)
    expect(slugs).toContain("master-timeline")
    expect(slugs).toContain("jesus-christ-the-centre")
    // Epilogue explorer exists and is part of the free explore set.
    expect(EPILOGUE_EXPLORER.id).toBe("rod-of-his-strength")
    expect(THEME_EXPLORERS.length).toBeGreaterThanOrEqual(6)
  })

  it("keeps every launch guard closed on the M12 candidate", () => {
    expect(Object.keys(LEARN_SURFACES).length).toBeGreaterThan(0)
    for (const [key, surface] of Object.entries(LEARN_SURFACES)) {
      expect(surface.publicationEligible, key).toBe(false)
    }
  })
})
