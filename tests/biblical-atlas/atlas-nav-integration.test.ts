import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// Navigation-integration pin (FINAL-007 §3): the Atlas must be reachable through
// the existing editor-gated administration navigation — never as an article and
// never by manual URL entry alone. Source-level pin: the admin layout is a server
// component behind Supabase auth, so wiring is asserted on the layout source
// (same disk-driven pin pattern as the artwork inventory counts).
const layoutSrc = readFileSync(
  join(process.cwd(), "app/admin/layout.tsx"),
  "utf8",
)

describe("admin navigation integrates the Biblical Atlas", () => {
  it("has a labelled nav entry pointing at the atlas hub", () => {
    expect(layoutSrc).toContain('href="/biblical-atlas"')
    expect(layoutSrc).toMatch(
      /href="\/biblical-atlas"[^>]*>Biblical Atlas — From Creation to Eternity</,
    )
  })

  it("links the hub itself, not an article route (no duplication)", () => {
    // The entry must sit in the shared admin nav (editor-gated layout), and must
    // not route through /blog or /admin/articles.
    expect(layoutSrc).not.toMatch(/href="\/admin\/articles\/biblical-atlas/)
    const atlasLinks = layoutSrc.match(/href="\/biblical-atlas[^"]*"/g) ?? []
    expect(atlasLinks).toEqual(['href="/biblical-atlas"'])
  })
})

// Hub epilogue entry (FINAL-009 §3): prominent, accessible, R8 illustration,
// linking the EXISTING explorers — never a duplicated project.
describe("hub epilogue entry", () => {
  const hubSrc = readFileSync(
    join(process.cwd(), "app/biblical-atlas/page.tsx"),
    "utf8",
  )

  it("renders a prominent R8 card linking the Rod of His Strength explorer", () => {
    expect(hubSrc).toContain('href="/biblical-atlas/explore/rod-of-his-strength"')
    expect(hubSrc).toContain("thumb_epilogue-panorama-rod-dove_v1.jpg")
    expect(hubSrc).toContain("atlas-epilogue-entry")
    // Accessible: labelled link + descriptive alt on the R8 thumbnail.
    expect(hubSrc).toMatch(/aria-label="Open the Rod of His Strength epilogue explorer/)
    expect(hubSrc).toMatch(/alt="R8 master panorama/)
  })

  it("also surfaces the Ark of Salvation explorer", () => {
    expect(hubSrc).toContain('href="/biblical-atlas/explore/salvation"')
    expect(hubSrc).toContain("Ark of Salvation explorer")
  })
})
