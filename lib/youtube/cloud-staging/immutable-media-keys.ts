/**
 * Immutable, versioned media object keys (EV-OPS-08C-R1 M2).
 *
 * Keys incorporate article identity, media kind, and approved fingerprint.
 * Existing matching objects may be reused after independent verification.
 * Existing conflicting objects must never be overwritten (no upsert).
 * Synthetic test runs use unique run IDs; cleanup deletes only that run's keys.
 */

import type { StagedMediaKind } from "./types"

const SHA256_HEX_RE = /^[a-f0-9]{64}$/i
const SAFE_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/

export type ImmutableMediaKindSegment = "long" | "shorts" | "thumb" | "voiceover"

export function mediaKindToKeySegment(
  kind: StagedMediaKind,
): ImmutableMediaKindSegment {
  if (kind === "shorts") return "shorts"
  if (kind === "thumbnail") return "thumb"
  if (kind === "voiceover") return "voiceover"
  return "long"
}

export function extensionForContentType(contentType: string): string {
  const ct = contentType.toLowerCase()
  if (ct === "image/jpeg" || ct === "image/jpg") return "jpg"
  if (ct === "image/png") return "png"
  if (ct === "image/webp") return "webp"
  if (ct.startsWith("video/")) return "mp4"
  if (ct.startsWith("audio/")) return "bin"
  return "bin"
}

export type BuildImmutableMediaKeyInput = {
  articleId: string
  kind: StagedMediaKind
  approvedSha256: string
  contentType?: string
  /** Unique synthetic / test-run identifier — scopes cleanup. */
  testRunId?: string
}

export type ImmutableMediaKeyResult =
  | { ok: true; objectKey: string; kindSegment: ImmutableMediaKindSegment }
  | { ok: false; code: "invalid_article_id" | "invalid_fingerprint" | "invalid_test_run_id"; detail: string }

/**
 * Build immutable versioned object key:
 *   youtube-masters/{articleId}/{kind}/{sha256}.{ext}
 * With test run:
 *   youtube-masters/{articleId}/runs/{runId}/{kind}/{sha256}.{ext}
 */
export function buildImmutableMediaObjectKey(
  input: BuildImmutableMediaKeyInput,
): ImmutableMediaKeyResult {
  const articleId = input.articleId.trim()
  if (!SAFE_ID_RE.test(articleId)) {
    return {
      ok: false,
      code: "invalid_article_id",
      detail: "articleId must be a safe relative path segment.",
    }
  }

  const sha = input.approvedSha256.trim().toLowerCase()
  if (!SHA256_HEX_RE.test(sha)) {
    return {
      ok: false,
      code: "invalid_fingerprint",
      detail: "approvedSha256 must be a 64-char hex digest.",
    }
  }

  if (input.testRunId !== undefined) {
    const runId = input.testRunId.trim()
    if (!SAFE_ID_RE.test(runId)) {
      return {
        ok: false,
        code: "invalid_test_run_id",
        detail: "testRunId must be a safe relative path segment.",
      }
    }
  }

  const kindSegment = mediaKindToKeySegment(input.kind)
  const ext = extensionForContentType(input.contentType || "application/octet-stream")
  const base = input.testRunId
    ? `youtube-masters/${articleId}/runs/${input.testRunId.trim()}`
    : `youtube-masters/${articleId}`

  return {
    ok: true,
    objectKey: `${base}/${kindSegment}/${sha}.${ext}`,
    kindSegment,
  }
}

/**
 * True when objectKey is scoped to the given synthetic test run.
 * Cleanup must only delete keys that pass this check for the current run.
 */
export function isObjectKeyOwnedByTestRun(
  objectKey: string,
  articleId: string,
  testRunId: string,
): boolean {
  const expectedPrefix = `youtube-masters/${articleId.trim()}/runs/${testRunId.trim()}/`
  return (
    objectKey.startsWith(expectedPrefix) &&
    !objectKey.includes("..") &&
    !objectKey.includes("\\")
  )
}

/**
 * Filter cleanup candidates to only those demonstrably owned by this test run.
 */
export function filterCleanupKeysForTestRun(input: {
  candidates: string[]
  articleId: string
  testRunId: string
}): string[] {
  return input.candidates.filter((key) =>
    isObjectKeyOwnedByTestRun(key, input.articleId, input.testRunId),
  )
}

export function newSyntheticTestRunId(now: Date = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z")
  const rand = Math.random().toString(36).slice(2, 10)
  return `r1-${stamp}-${rand}`
}
