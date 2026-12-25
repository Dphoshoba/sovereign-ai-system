/**
 * EV-OPS-08K-R5 — Privacy / Data Deletion contact and revocation wording.
 * Reads source files only. Does not call Google, send mail, deploy, or touch
 * credentials or Article.content.
 *
 * R6 replaced the newsletter-dependent YouTube contact path with the
 * Director-verified privacy address. Remaining R5 contracts stay here:
 * no circular Privacy / Data Deletion contact loop, revocation independent
 * of a later deletion request, and no unimplemented automatic-deletion claim.
 */
import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const cwd = process.cwd()

function read(rel: string): string {
  return fs.readFileSync(path.join(cwd, rel), "utf8").replace(/\s+/g, " ")
}

describe("EV-OPS-08K-R5 revocation, deletion, and contact corrections", () => {
  it("gives Privacy a direct YouTube contact route and does not invent an unsupported email", () => {
    const privacy = read("app/privacy/page.tsx")
    expect(privacy).toContain("YouTube privacy question")
    expect(privacy).toContain("requesting deletion of stored YouTube operator")
    expect(privacy).not.toContain("support@sovereign-ai.com")
    expect(privacy).not.toContain("following the privacy contact path")
    expect(privacy).not.toContain(
      "Stored YouTube OAuth tokens can then be deleted using the instructions",
    )
    expect(privacy).not.toContain(
      "Reply to an Echoes &amp; Visions newsletter email you received",
    )
  })

  it("does not make Data Deletion contact depend on the Privacy page", () => {
    const deletion = read("app/data-deletion/page.tsx")
    expect(deletion).toContain("YouTube privacy question")
    expect(deletion).not.toContain("following the privacy contact path")
    expect(deletion).not.toContain("channels published for Echoes")
    expect(deletion).not.toContain("support@sovereign-ai.com")
    expect(deletion).not.toContain(
      "replying to an Echoes &amp; Visions newsletter email you received",
    )
  })

  it("separates revocation from a later deletion request", () => {
    const privacy = read("app/privacy/page.tsx")
    const deletion = read("app/data-deletion/page.tsx")
    expect(privacy).toContain(
      "Revoking access there does not require a second deletion request.",
    )
    expect(privacy).not.toContain("then request deletion")
    expect(deletion).toContain(
      "Revocation does not require a second deletion request.",
    )
    expect(deletion).toContain(
      "A deletion request is not required for revocation",
    )
    expect(deletion).not.toContain("After revocation, request deletion")
  })

  it("does not promise unimplemented YouTube deletion", () => {
    const privacy = read("app/privacy/page.tsx")
    const deletion = read("app/data-deletion/page.tsx")
    for (const source of [privacy, deletion]) {
      expect(source).toContain("does not yet automatically")
      expect(source).toContain(
        "does not claim that those deletions already happen automatically",
      )
      expect(source).toContain(
        "Deleting data stored by this application does not delete videos",
      )
    }
    expect(privacy).toContain("within 30 calendar days")
    expect(deletion).toContain("within 30 calendar days")
  })

  it("keeps homepage, terms, operator-only, and design contracts intact", () => {
    const home = read("app/page.tsx")
    const landing = read("app/sovereign-ai/page.tsx")
    const terms = read("app/terms/page.tsx")
    const legal = read("components/public/LegalDoc.tsx")
    expect(home).toContain('redirect("/sovereign-ai")')
    expect(landing).toContain("YouTube API Services")
    expect(landing).toContain('href="/privacy"')
    expect(landing).toContain('href="/terms"')
    expect(landing).toContain("Sovereign AI | Echoes & Visions")
    expect(terms).toContain("https://www.youtube.com/t/terms")
    expect(terms).toContain("you agree to be bound by the")
    expect(read("app/data-deletion/page.tsx")).toContain('overflowWrap: "break-word"')
    expect(legal).toContain('href: "/privacy"')
    expect(legal).toContain('href: "/terms"')
    expect(legal).toContain('href: "/data-deletion"')
    const articlePage = read("app/blog/[slug]/page.tsx")
    expect(articlePage).not.toContain("youtube.upload")
    expect(articlePage).not.toContain("EV-OPS-08K-R5")
  })
})
