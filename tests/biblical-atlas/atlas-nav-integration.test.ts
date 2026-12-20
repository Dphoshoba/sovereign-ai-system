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
