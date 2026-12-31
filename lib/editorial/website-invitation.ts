/**
 * Website invitation enforcement assessor (EV-OPS-06 / EV-OPS-08A).
 * Pure check — does not write, append, or strip Article.content.
 */

import { isPromotionalSiteInvitationUrl } from "../research/article-source-links"

/** Preview/Prod activation flag — default off preserves pin behaviour until GO. */
export const WEBSITE_INVITATION_ENFORCEMENT_ENV = "WEBSITE_INVITATION_ENFORCEMENT"

export function isWebsiteInvitationEnforcementEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env[WEBSITE_INVITATION_ENFORCEMENT_ENV] === "1"
}

export type WebsiteInvitationCode =
  | "missing_website_invitation"
  | "invitation_not_closing"
  | "duplicate_website_invitation"
  | "invitation_target_not_canonical"
  | "invitation_inside_quotation"

export type WebsiteInvitationFinding = {
  code: WebsiteInvitationCode
  reason: string
}

const CANONICAL_HOST = "www.echoesandvisions.com"
const MARKDOWN_LINK = /\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/gi
const BARE_URL = /https?:\/\/[^\s)\]>'"]+/gi

function stripTrailingPunctuation(url: string): string {
  return url.replace(/[.,;:!?]+$/g, "")
}

export { isPromotionalSiteInvitationUrl }

export function isCanonicalHomepageInvitationUrl(url: string): boolean {
  try {
    const parsed = new URL(stripTrailingPunctuation(url))
    if (parsed.protocol !== "https:") return false
    if (parsed.hostname.toLowerCase() !== CANONICAL_HOST) return false
    if (parsed.pathname !== "/" && parsed.pathname !== "") return false
    if (parsed.search || parsed.hash) return false
    return true
  } catch {
    return false
  }
}

function readerBodyBeforeSources(content: string): string {
  const lines = content.replace(/\r\n/g, "\n").split("\n")
  const out: string[] = []
  for (const line of lines) {
    if (/^##\s+Sources\b/i.test(line.trim())) break
    out.push(line)
  }
  return out.join("\n")
}

function bodyAfterSources(content: string): string {
  const lines = content.replace(/\r\n/g, "\n").split("\n")
  const idx = lines.findIndex((line) => /^##\s+Sources\b/i.test(line.trim()))
  if (idx < 0) return ""
  return lines.slice(idx + 1).join("\n")
}

function collectInvitationUrls(text: string): string[] {
  const urls: string[] = []
  for (const match of text.matchAll(MARKDOWN_LINK)) {
    const url = stripTrailingPunctuation(match[2] ?? "")
    if (isPromotionalSiteInvitationUrl(url) || isCanonicalHomepageInvitationUrl(url)) {
      urls.push(url)
    }
  }
  for (const match of text.matchAll(BARE_URL)) {
    const url = stripTrailingPunctuation(match[0] ?? "")
    if (isPromotionalSiteInvitationUrl(url) || isCanonicalHomepageInvitationUrl(url)) {
      // Avoid double-count when already captured via markdown link.
      if (!urls.includes(url)) urls.push(url)
    }
  }
  return urls
}

function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

function isBlockquoteParagraph(paragraph: string): boolean {
  const lines = paragraph.split("\n").filter((l) => l.trim())
  return lines.length > 0 && lines.every((l) => /^\s*>/.test(l))
}

function lastNonEmptyParagraph(text: string): string | null {
  const parts = paragraphs(text)
  return parts.length ? parts[parts.length - 1]! : null
}

/**
 * Returns null when the reader markdown is acceptable, or a stable finding.
 */
export function assessWebsiteInvitation(
  content: string | null | undefined,
): WebsiteInvitationFinding | null {
  if (content == null || !content.trim()) {
    return {
      code: "missing_website_invitation",
      reason:
        "Reader body is empty; add one closing paragraph with https://www.echoesandvisions.com/.",
    }
  }

  const beforeSources = readerBodyBeforeSources(content)
  const afterSources = bodyAfterSources(content)
  const allInReader = collectInvitationUrls(beforeSources)
  const inSourcesOnly = collectInvitationUrls(afterSources)

  const closing = lastNonEmptyParagraph(beforeSources)
  if (!closing) {
    return {
      code: "missing_website_invitation",
      reason: "No closing paragraph found before Sources.",
    }
  }

  if (isBlockquoteParagraph(closing) && collectInvitationUrls(closing).length > 0) {
    return {
      code: "invitation_inside_quotation",
      reason: "Closing invitation sits inside a blockquote.",
    }
  }

  const closingUrls = collectInvitationUrls(closing)
  if (closingUrls.length === 0) {
    if (allInReader.length > 0) {
      return {
        code: "invitation_not_closing",
        reason:
          "A homepage link exists earlier in the body, but not as the closing paragraph.",
      }
    }
    if (inSourcesOnly.length > 0) {
      return {
        code: "invitation_not_closing",
        reason:
          "A homepage link appears only after ## Sources; it is not the reader close.",
      }
    }
    return {
      code: "missing_website_invitation",
      reason:
        "Closing paragraph has no link to https://www.echoesandvisions.com/.",
    }
  }

  const closingUrl = closingUrls[0]!
  if (!isCanonicalHomepageInvitationUrl(closingUrl)) {
    return {
      code: "invitation_target_not_canonical",
      reason:
        "Closing invitation must use https://www.echoesandvisions.com/ (https, www, path /, no query/hash).",
    }
  }

  // Invitation earlier in body in addition to closing ⇒ duplicate.
  const earlier = paragraphs(beforeSources).slice(0, -1).join("\n\n")
  if (collectInvitationUrls(earlier).length > 0) {
    return {
      code: "duplicate_website_invitation",
      reason: "Homepage invitation appears more than once in the reader body.",
    }
  }

  return null
}

export function websiteInvitationBlockReason(
  content: string | null | undefined,
): string | null {
  const finding = assessWebsiteInvitation(content)
  if (!finding) return null
  return `${finding.code}: ${finding.reason}`
}

/**
 * Gate helper: when enforcement is off, returns null (no block).
 * Assessor itself is always available for tests and operator checks.
 */
export function websiteInvitationGateReason(
  content: string | null | undefined,
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  if (!isWebsiteInvitationEnforcementEnabled(env)) return null
  return websiteInvitationBlockReason(content)
}

/**
 * True when a sentence/paragraph is the closing website invitation and should
 * not be scored as a research claim.
 */
export function isWebsiteInvitationPassage(text: string): boolean {
  const urls = collectInvitationUrls(text)
  if (urls.length === 0) return false
  return urls.every(
    (u) => isCanonicalHomepageInvitationUrl(u) || isPromotionalSiteInvitationUrl(u),
  )
}
