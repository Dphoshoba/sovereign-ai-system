/**
 * EV-ATLAS-01 — Fail-closed publication eligibility for atlas chapters.
 *
 * Mirrors the repository guard convention (lib/publishing/publication-guard.ts):
 * a block-reason function returning null only when publication is allowed.
 * Anything not explicitly satisfied blocks. Extends — never relaxes —
 * EV-BIBLE-AUTHORITY-001 human-authority (L2) requirements.
 */

import type { AtlasChapter } from "./types"
import { validateAtlasChapter } from "./validation"

/**
 * Returns null when the chapter may be publicly available; otherwise the
 * first blocking reason. Public chapter availability requires ALL of:
 * - valid chapter metadata (validation.ts),
 * - human editorial approval with recorded approver and timestamp,
 * - completed Scripture verification,
 * - completed artwork verification whenever illustrations exist,
 * - real teaching content (placeholder chapters are never published),
 * - no resources in a broken state (enforced by validation).
 */
export function atlasChapterBlockReason(chapter: AtlasChapter): string | null {
  const metadataProblems = validateAtlasChapter(chapter)
  if (metadataProblems.length > 0) {
    return `Chapter metadata is invalid: ${metadataProblems[0]}`
  }

  const { editorial, scripture, artwork } = chapter.review

  if (editorial.status === "rejected") {
    return "Chapter has been rejected by editorial review."
  }
  if (editorial.status !== "approved") {
    return "Chapter has not received human editorial approval."
  }
  if (!editorial.approvedBy || !editorial.approvedAt) {
    return "Editorial approval must record approver identity and timestamp."
  }

  if (scripture.status === "failed") {
    return "Scripture verification failed and must be resolved before publication."
  }
  if (scripture.status !== "verified") {
    return "Scripture verification is not complete."
  }

  if (chapter.illustrations.length > 0) {
    if (artwork.status === "failed") {
      return "Artwork verification failed and must be resolved before publication."
    }
    if (artwork.status !== "verified") {
      return "Artwork verification is not complete."
    }
    // EV-ATLAS-02 §6: every plate carries its own lifecycle state; import alone
    // never verifies. Any plate short of verified/approved blocks publication.
    for (const illustration of chapter.illustrations) {
      if (illustration.artworkState !== "verified" && illustration.artworkState !== "approved") {
        return `Illustration "${illustration.plate ?? illustration.src}" is "${illustration.artworkState}"; unverified artwork must not be exposed publicly.`
      }
    }
  }

  if (chapter.teachingSections.length === 0) {
    return "Chapter has no teaching content; placeholder chapters must not be published."
  }

  return null
}

/** Single boolean used by routes to decide public rendering. Fail-closed. */
export function isAtlasChapterPubliclyAvailable(chapter: AtlasChapter): boolean {
  return atlasChapterBlockReason(chapter) === null
}
