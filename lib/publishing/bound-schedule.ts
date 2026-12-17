/**
 * Immutable original schedule retention (EV-OPS-08A / R1).
 * Append-only ArticleReviewNote action `bound-schedule`.
 * Hashers (computeArticleAuditFingerprint / computePackageFingerprint) are UNCHANGED.
 *
 * Persistence into the schedule transaction is behind
 * BOUND_SCHEDULE_PERSISTENCE=1 (default off) so Production pin behaviour
 * stays unchanged until Preview activation.
 */

import { createHash } from "node:crypto"
import type { ReviewNoteLike } from "./distribution-scope"

export const BOUND_SCHEDULE_ACTION = "bound-schedule"
export const BOUND_SCHEDULE_PERSISTENCE_ENV = "BOUND_SCHEDULE_PERSISTENCE"

export function isBoundSchedulePersistenceEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env[BOUND_SCHEDULE_PERSISTENCE_ENV] === "1"
}

export type BoundSchedulePayload = {
  v: 1
  articleId: string
  /** ISO instant retained for historical package verify even if scheduledFor is later nulled. */
  scheduledFor: string
  /** Adelaide wall display for operator reports (optional). */
  adelaideWallClock?: string
  contentFingerprint: string
  packageFingerprint: string
  destinations: string[]
  boundAt: string
  boundBy: string
  note?: string
}

export type ScheduleColumnClassification =
  | { kind: "bound_intact"; scheduledFor: string }
  | { kind: "schedule_column_nulled"; retainedScheduledFor: string }
  | { kind: "missing_bound_schedule" }
  | { kind: "mismatch"; detail: string }

export function serializeBoundSchedule(payload: BoundSchedulePayload): string {
  return JSON.stringify(payload)
}

export function parseBoundSchedule(
  note: string | null | undefined,
): BoundSchedulePayload | null {
  if (!note) return null
  try {
    const parsed = JSON.parse(note) as BoundSchedulePayload
    if (parsed?.v !== 1) return null
    if (typeof parsed.articleId !== "string") return null
    if (typeof parsed.scheduledFor !== "string") return null
    if (typeof parsed.contentFingerprint !== "string") return null
    if (typeof parsed.packageFingerprint !== "string") return null
    if (!Array.isArray(parsed.destinations)) return null
    return parsed
  } catch {
    return null
  }
}

export function latestBoundSchedule(
  notes: ReviewNoteLike[],
): BoundSchedulePayload | null {
  const matches = notes
    .filter((n) => n.action === BOUND_SCHEDULE_ACTION)
    .map((n) => ({ note: n, payload: parseBoundSchedule(n.note) }))
    .filter((row): row is { note: ReviewNoteLike; payload: BoundSchedulePayload } =>
      Boolean(row.payload),
    )
  if (matches.length === 0) return null
  matches.sort((a, b) => {
    const aTime = a.note.createdAt ? new Date(a.note.createdAt).getTime() : 0
    const bTime = b.note.createdAt ? new Date(b.note.createdAt).getTime() : 0
    return aTime - bTime
  })
  return matches[matches.length - 1]?.payload ?? null
}

export function buildBoundSchedulePayload(
  input: Omit<BoundSchedulePayload, "v" | "boundAt"> & { boundAt?: string },
): BoundSchedulePayload {
  return {
    v: 1,
    articleId: input.articleId,
    scheduledFor: input.scheduledFor,
    adelaideWallClock: input.adelaideWallClock,
    contentFingerprint: input.contentFingerprint,
    packageFingerprint: input.packageFingerprint,
    destinations: [...input.destinations],
    boundAt: input.boundAt || new Date().toISOString(),
    boundBy: input.boundBy,
    note: input.note,
  }
}

/**
 * Immutable schedule fingerprint for acceptance tests — not a package hasher.
 * Hashers remain untouched; this only fingerprints the bound-schedule note fields.
 */
export function computeBoundScheduleFingerprint(
  payload: BoundSchedulePayload,
): string {
  const canonical = [
    payload.articleId,
    payload.scheduledFor,
    payload.contentFingerprint,
    payload.packageFingerprint,
    [...payload.destinations].sort().join(","),
  ].join("|")
  return createHash("sha256").update(canonical, "utf8").digest("hex")
}

/**
 * Null scheduledFor after publish with a retained bound-schedule note ⇒
 * schedule_column_nulled — not a rebind trigger.
 */
export function classifyScheduleColumn(input: {
  liveScheduledFor: Date | string | null | undefined
  bound: BoundSchedulePayload | null
}): ScheduleColumnClassification {
  if (!input.bound) {
    return { kind: "missing_bound_schedule" }
  }
  const live =
    input.liveScheduledFor == null
      ? null
      : new Date(input.liveScheduledFor).toISOString()

  if (live === null) {
    return {
      kind: "schedule_column_nulled",
      retainedScheduledFor: input.bound.scheduledFor,
    }
  }

  if (live === new Date(input.bound.scheduledFor).toISOString()) {
    return { kind: "bound_intact", scheduledFor: live }
  }

  return {
    kind: "mismatch",
    detail: `Live scheduledFor ${live} differs from bound ${input.bound.scheduledFor}`,
  }
}

/**
 * Historical package fingerprint reproducibility from a retained bound-schedule
 * note — does not call or alter computePackageFingerprint.
 */
export function historicalPackageFingerprintFromBound(
  bound: BoundSchedulePayload | null,
): string | null {
  return bound?.packageFingerprint ?? null
}

export type BoundSchedulePersistInput = {
  articleId: string
  scheduledFor: Date | string
  adelaideWallClock?: string
  contentFingerprint: string
  packageFingerprint: string
  destinations: string[]
  boundBy: string
  note?: string
  boundAt?: string
}

/**
 * Build the review-note create args for use inside the schedule transaction.
 * Callers must only invoke when isBoundSchedulePersistenceEnabled() or an
 * explicit persistBoundSchedule input override is set.
 */
export function boundScheduleReviewNoteCreateData(
  input: BoundSchedulePersistInput,
): {
  articleId: string
  action: typeof BOUND_SCHEDULE_ACTION
  reviewer: string
  note: string
} {
  const scheduledFor =
    typeof input.scheduledFor === "string"
      ? new Date(input.scheduledFor).toISOString()
      : input.scheduledFor.toISOString()
  const payload = buildBoundSchedulePayload({
    articleId: input.articleId,
    scheduledFor,
    adelaideWallClock: input.adelaideWallClock,
    contentFingerprint: input.contentFingerprint,
    packageFingerprint: input.packageFingerprint,
    destinations: input.destinations,
    boundBy: input.boundBy,
    note: input.note,
    boundAt: input.boundAt,
  })
  return {
    articleId: input.articleId,
    action: BOUND_SCHEDULE_ACTION,
    reviewer: input.boundBy,
    note: serializeBoundSchedule(payload),
  }
}
