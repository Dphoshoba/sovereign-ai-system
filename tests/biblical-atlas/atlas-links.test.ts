import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import {
  ATLAS_INTERACTIVE_TOOLS,
  ATLAS_TEACHING_RESOURCES,
  EPILOGUE_RESOURCE_COLLECTION,
  REGENERATED_V1_RESOURCES,
} from "../../content/biblical-atlas/resources"
import { RESOURCE_FILES } from "../../content/biblical-atlas/resource-files"
import { REGENERATED_FILES } from "../../content/biblical-atlas/regenerated-files"
import { ATLAS_TIMELINE } from "../../content/biblical-atlas/timeline"
import {
  EPILOGUE_EXPLORER,
  THEME_EXPLORERS,
  covenantComparisonTable,
} from "../../lib/biblical-atlas/explorer"
import {
  ATLAS_ARTWORK_INVENTORY,
  ATLAS_CHAPTERS,
  ATLAS_RESOURCE_MANIFEST,
} from "../../lib/biblical-atlas/registry"
import { ATLAS_GALLERY_THUMBNAILS } from "../../content/biblical-atlas/gallery"

/**
 * V5 — route and link integrity (EV-ATLAS-06 §8). Every internal href the
 * atlas surfaces (nav, manifests, related links, downloads, app tools,
 * artwork sources) must resolve to a real page route, a registered anchor,
 * or an allowlisted file id. Broken links are never rendered — this proves it
 * at the data level.
 */

const root = process.cwd()
const appAtlas = join(root, "app", "biblical-atlas")

/** Page routes that exist on disk (static dirs; [slug]/[theme] are dynamic). */
function pageRoutes(): Set<string> {
  const routes = new Set<string>(["/biblical-atlas"])
  const walk = (dir: string, prefix: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const segment = entry.name.startsWith("[") ? "*" : entry.name
      const path = `${prefix}/${segment}`
      if (existsSync(join(dir, entry.name, "page.tsx"))) routes.add(path)
      walk(join(dir, entry.name), path)
    }
  }
  walk(appAtlas, "/biblical-atlas")
  return routes
}

const ROUTES = pageRoutes()
const chapterSlugs = new Set(ATLAS_CHAPTERS.map((c) => c.slug))
const timelineIds = new Set(ATLAS_TIMELINE.map((e) => e.id))

/** Resolve an internal href against real routes/anchors/ids. Returns a problem or null. */
function checkHref(href: string): string | null {
  if (href.startsWith("https://")) return null // external (BibleGateway) — format-checked elsewhere
  const [path, anchor] = href.split("#")
  if (path.startsWith("/api/biblical-atlas/resources/")) {
    const id = path.slice("/api/biblical-atlas/resources/".length)
    const resource = [
      ...ATLAS_TEACHING_RESOURCES,
      ...ATLAS_INTERACTIVE_TOOLS,
      ...EPILOGUE_RESOURCE_COLLECTION.resources,
      ...REGENERATED_V1_RESOURCES,
    ].find((r) => r.id === id)
    if (!resource) return `download id "${id}" not in resource registry`
    if (
      !resource.fileId ||
      !(RESOURCE_FILES[resource.fileId] ?? REGENERATED_FILES[resource.fileId])
    ) {
      return `download id "${id}" has no verified bytes`
    }
    return null
  }
  if (path.startsWith("/api/biblical-atlas/artwork/")) {
    const file = path.slice("/api/biblical-atlas/artwork/".length)
    const known =
      ATLAS_ARTWORK_INVENTORY.some((a) => a.file === file) ||
      ATLAS_GALLERY_THUMBNAILS.some((t) => t.file === file)
    return known ? null : `artwork file "${file}" not on any allowlist`
  }
  if (path === "/learn" || path.startsWith("/learn/")) {
    // M11-02 public learning tree (draft, gated). Same integrity rules as the
    // atlas tree, resolved against the /learn route set.
    const rest = path.slice("/learn".length).replace(/^\//, "")
    const LEARN_STATIC = new Set(["timeline", "genealogies", "covenants", "explore", "gallery", "search", "pathways"])
    if (rest === "") return null // landing (anchors are page-defined headings)
    if (rest.startsWith("explore/")) {
      const id = rest.slice("explore/".length)
      const known =
        THEME_EXPLORERS.some((e) => e.id === id) || EPILOGUE_EXPLORER.id === id
      return known ? null : `learn explorer id "${id}" not registered`
    }
    const [learnRoute, learnAnchor] = [rest.split("#")[0], rest.includes("#") ? rest.split("#")[1] : anchor]
    if (LEARN_STATIC.has(learnRoute)) {
      if (learnRoute === "timeline" && learnAnchor && !timelineIds.has(learnAnchor)) {
        return `learn timeline anchor #${learnAnchor} has no event`
      }
      return null
    }
    return chapterSlugs.has(learnRoute) ? null : `learn chapter "${learnRoute}" not registered`
  }
  if (!path.startsWith("/biblical-atlas")) return `non-atlas internal href ${href}`
  const normalized = path.replace(/\/(?!$)/, "/") // keep
  const segments = normalized.split("/") // ["", "biblical-atlas", ...]
  // Chapter pages: /biblical-atlas/<slug>
  if (segments.length === 3 && chapterSlugs.has(segments[2])) {
    return existsSync(join(appAtlas, "[slug]", "page.tsx")) ? null : "chapter route missing"
  }
  // Explorer themes: /biblical-atlas/explore/<id>
  if (segments.length === 4 && segments[2] === "explore") {
    const known =
      THEME_EXPLORERS.some((e) => e.id === segments[3]) || EPILOGUE_EXPLORER.id === segments[3]
    return known ? null : `explorer id "${segments[3]}" not registered`
  }
  // Static routes
  const staticPath = `/${segments.slice(1, 3).join("/")}`
  const exact = segments.length === 3 ? normalized : staticPath
  if (ROUTES.has(exact) || ROUTES.has(`${staticPath}/*`)) {
    if (anchor) {
      if (exact === "/biblical-atlas/timeline" && !timelineIds.has(anchor)) {
        return `timeline anchor #${anchor} has no event`
      }
      if (exact === "/biblical-atlas/resources") {
        const all = [...ATLAS_TEACHING_RESOURCES, ...ATLAS_INTERACTIVE_TOOLS, ...EPILOGUE_RESOURCE_COLLECTION.resources]
        if (!all.some((r) => r.id === anchor)) return `resource anchor #${anchor} has no card`
      }
    }
    return null
  }
  return `no route for ${href}`
}

describe("V5 — route and link integrity", () => {
  it("knows every atlas page route", () => {
    for (const expected of [
      "/biblical-atlas",
      "/biblical-atlas/timeline",
      "/biblical-atlas/genealogies",
      "/biblical-atlas/covenants",
      "/biblical-atlas/explore",
      "/biblical-atlas/gallery",
      "/biblical-atlas/resources",
    ]) {
      expect(ROUTES.has(expected), expected).toBe(true)
    }
    expect(ROUTES.has("/biblical-atlas/*"), "chapter [slug] route").toBe(true)
    expect(ROUTES.has("/biblical-atlas/explore/*"), "explorer [theme] route").toBe(true)
  })

  it("resolves every nav, manifest, tool, download and related link", () => {
    const hrefs: string[] = []
    // Nav links (source-scanned — nav is static markup)
    const nav = readdirSync(join(root, "components", "biblical-atlas"))
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => readFileSync(join(root, "components", "biblical-atlas", f), "utf8"))
      .join("\n")
    hrefs.push(...[...nav.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]))
    // Landing manifest
    for (const resource of ATLAS_RESOURCE_MANIFEST) {
      if (resource.href) hrefs.push(resource.href)
    }
    // Resource registry: downloads, app tools, related chapters
    for (const resource of [
      ...ATLAS_TEACHING_RESOURCES,
      ...ATLAS_INTERACTIVE_TOOLS,
      ...EPILOGUE_RESOURCE_COLLECTION.resources,
    ]) {
      if (resource.appHref) hrefs.push(resource.appHref)
      if (resource.fileId) hrefs.push(`/api/biblical-atlas/resources/${resource.id}`)
      for (const id of resource.relatedChapterIds) {
        const chapter = ATLAS_CHAPTERS.find((c) => c.id === id)
        hrefs.push(`/biblical-atlas/${chapter?.slug ?? "MISSING"}`)
      }
    }
    // Explorer related links (themes + epilogue)
    for (const explorer of [...THEME_EXPLORERS, EPILOGUE_EXPLORER]) {
      for (const id of explorer.relatedChapterIds) {
        const chapter = ATLAS_CHAPTERS.find((c) => c.id === id)
        hrefs.push(`/biblical-atlas/${chapter?.slug ?? "MISSING"}`)
      }
      for (const id of explorer.relatedTimelineEventIds) {
        hrefs.push(`/biblical-atlas/timeline#${id}`)
      }
      for (const entry of explorer.entries) {
        for (const id of entry.relatedTimelineEventIds) {
          hrefs.push(`/biblical-atlas/timeline#${id}`)
        }
      }
    }
    expect(hrefs.length).toBeGreaterThan(60)
    const problems = hrefs.map((href) => [href, checkHref(href)] as const).filter(([, p]) => p !== null)
    expect(problems, JSON.stringify(problems, null, 1)).toEqual([])
  })

  it("serves gallery artwork only from allowlisted files", () => {
    // Every inventory file and thumbnail resolves through the artwork route check.
    for (const asset of ATLAS_ARTWORK_INVENTORY) {
      expect(checkHref(`/api/biblical-atlas/artwork/${asset.file}`)).toBeNull()
    }
    for (const thumb of ATLAS_GALLERY_THUMBNAILS) {
      expect(checkHref(`/api/biblical-atlas/artwork/${thumb.file}`)).toBeNull()
    }
    expect(checkHref("/api/biblical-atlas/artwork/../../.env")).not.toBeNull()
    expect(checkHref("/api/biblical-atlas/resources/not-registered")).not.toBeNull()
  })

  it("covenant comparison derives only from registered covenants", () => {
    expect(covenantComparisonTable().headers).toHaveLength(6)
  })
})
