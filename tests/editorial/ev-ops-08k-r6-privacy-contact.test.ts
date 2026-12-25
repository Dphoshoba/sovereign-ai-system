/**
 * EV-OPS-08K-R6 — monitored privacy contact and 7-day / 30-day obligations.
 * Reads source files only. Does not send mail, deploy, or touch credentials
 * or Article.content.
 */
import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const cwd = process.cwd()

function read(rel: string): string {
  return fs.readFileSync(path.join(cwd, rel), "utf8").replace(/\s+/g, " ")
}

const PRIVACY_MAILTO = 'href="mailto:privacy@echoesandvisions.com"'
const PRIVACY_ADDRESS = "privacy@echoesandvisions.com"

describe("EV-OPS-08K-R6 monitored privacy contact", () => {
  it("publishes clickable privacy mailto links on Privacy and Data Deletion", () => {
    const privacy = read("app/privacy/page.tsx")
    const deletion = read("app/data-deletion/page.tsx")
    for (const source of [privacy, deletion]) {
      expect(source).toContain(PRIVACY_MAILTO)
      expect(source).toContain(PRIVACY_ADDRESS)
      expect(source).toContain("direct monitored contact")
      expect(source).not.toContain("support@sovereign-ai.com")
      expect(source).not.toContain("newsletter@news.echoesandvisions.com")
    }
    expect(privacy.match(/mailto:privacy@echoesandvisions\.com/g)?.length).toBeGreaterThanOrEqual(3)
    expect(deletion.match(/mailto:privacy@echoesandvisions\.com/g)?.length).toBeGreaterThanOrEqual(3)
  })

  it("replaces newsletter-dependent YouTube contact instructions", () => {
    const privacy = read("app/privacy/page.tsx")
    const deletion = read("app/data-deletion/page.tsx")
    expect(privacy).not.toContain(
      "Reply to an Echoes &amp; Visions newsletter email you received",
    )
    expect(privacy).not.toContain(
      "newsletter email you received and state that you have a YouTube",
    )
    expect(privacy).not.toContain(
      "newsletter email you received and request deletion of stored YouTube",
    )
    expect(deletion).not.toContain(
      "replying to an Echoes &amp; Visions newsletter email you received",
    )
    expect(deletion).not.toContain("use the same reply route")
    expect(deletion).toContain(
      "You do not need to have received a newsletter in order to use it.",
    )
    expect(privacy).toContain(
      "You do not need to have received a newsletter in order to use it.",
    )
  })

  it("states the 7-day deletion-request obligation separately from 30-day revocation", () => {
    const privacy = read("app/privacy/page.tsx")
    const deletion = read("app/data-deletion/page.tsx")
    for (const source of [privacy, deletion]) {
      expect(source).toContain("within 7 calendar days")
      expect(source).toContain("within 30 calendar days")
      expect(source).toContain("Google security-settings revocation")
    }
    expect(privacy).toContain(
      "That 7-day deletion-request obligation is separate from the 30-day Google security-settings revocation obligation.",
    )
    expect(deletion).toContain(
      "That 7-day obligation is separate from the 30-day Google security-settings revocation obligation.",
    )
    expect(privacy).toContain(
      "Revoking access there does not require a second deletion request.",
    )
    expect(deletion).toContain(
      "Revocation does not require a second deletion request.",
    )
  })

  it("does not promise deletions the current implementation cannot keep", () => {
    const privacy = read("app/privacy/page.tsx")
    const deletion = read("app/data-deletion/page.tsx")
    for (const source of [privacy, deletion]) {
      expect(source).toContain("does not yet automatically")
      expect(source).toContain(
        "does not claim that those deletions already happen automatically",
      )
      expect(source).not.toContain("we automatically delete")
      expect(source).not.toContain("already deleted within 7")
    }
    expect(privacy).toContain(
      "This website does not yet automatically complete that deletion.",
    )
    expect(deletion).toContain(
      "This website does not yet automatically complete that deletion.",
    )
  })

  it("does not publish unverified or unnamed addresses on the legal pages", () => {
    const privacy = read("app/privacy/page.tsx")
    const deletion = read("app/data-deletion/page.tsx")
    const terms = read("app/terms/page.tsx")
    for (const source of [privacy, deletion, terms]) {
      expect(source).not.toContain("hello@")
      expect(source).not.toContain("support@echoesandvisions.com")
      expect(source).not.toContain("mailto:hello@")
      expect(source).not.toContain("mailto:support@")
    }
  })
})
