/**
 * EV-OPS-08K-R4 — public-site YouTube / Google OAuth compliance pages.
 * Reads source files only. Does not call Google, deploy, or touch Article.content.
 */
import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const cwd = process.cwd()

function read(rel: string): string {
  return fs.readFileSync(path.join(cwd, rel), "utf8")
}

describe("EV-OPS-08K-R4 public-site YouTube compliance", () => {
  it("keeps the homepage redirect and describes YouTube publication on the landing page", () => {
    const home = read("app/page.tsx")
    const landing = read("app/sovereign-ai/page.tsx")
    expect(home).toContain('redirect("/sovereign-ai")')
    expect(landing).toContain("YouTube publication for Bible teachings and reflections")
    expect(landing).toContain("YouTube API Services")
    expect(landing).toContain('href="/privacy"')
    expect(landing).toContain('href="/terms"')
    expect(landing).toContain("Sovereign AI | Echoes & Visions")
    expect(landing).toContain("Governed Intelligence for Human Flourishing.")
  })

  it("discloses YouTube scopes, Google user data, revocation, and Limited Use", () => {
    const privacy = read("app/privacy/page.tsx")
    expect(privacy).toContain("YouTube API Services")
    expect(privacy).toContain("youtube.upload")
    expect(privacy).toContain("youtube.readonly")
    expect(privacy).toContain("Google user data")
    expect(privacy).toContain("https://www.google.com/policies/privacy")
    expect(privacy).toContain("https://security.google.com/settings/security/permissions")
    expect(privacy).toContain("Google API Services User Data Policy")
    expect(privacy).toContain("Limited Use")
    expect(privacy).toContain("/data-deletion")
    expect(privacy).toContain('updated="25 December 2026"')
  })

  it("states YouTube Terms of Service agreement", () => {
    const terms = read("app/terms/page.tsx")
    expect(terms).toContain("https://www.youtube.com/t/terms")
    expect(terms).toContain("YouTube Terms of Service")
    expect(terms).toContain("you agree to be bound by the")
    expect(terms).toContain('updated="25 December 2026"')
  })

  it("publishes YouTube revocation and deletion instructions", () => {
    const deletion = read("app/data-deletion/page.tsx")
    expect(deletion).toContain("YouTube / Google revocation and deletion")
    expect(deletion).toContain("https://security.google.com/settings/security/permissions")
    expect(deletion).toContain("youtube.upload")
    expect(deletion).toContain("youtube.readonly")
  })

  it("does not put operational metadata into article renderer sources", () => {
    const articlePage = read("app/blog/[slug]/page.tsx")
    expect(articlePage).not.toContain("youtube.upload")
    expect(articlePage).not.toContain("EV-OPS-08K-R4")
  })
})
