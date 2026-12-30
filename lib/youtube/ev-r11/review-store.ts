/**
 * Director review records for EV-R11.
 *
 * Each record is an AiJob row `ev-r11-review-<jobId>` with type `ev-r11-review`
 * and status `approved`. Revocation sets status `revoked`. The executor role
 * can read these rows and is barred from writing them by row-level security.
 */

import type { Approved, Query } from "../cloud-executor/queue-pass"
import { signedReview, verifyDirectorMediaAttestation, type Envelope } from "../cloud-executor/signed-review"
import { validateApprovedBaseline, type ApprovedMediaBaseline } from "./integrity"
import { publicationDescriptionIncludesDirection } from "./publication-direction"

export const R11_REVIEW_TYPE = "ev-r11-review"

export type MediaAttestation = {
  jobId: string
  environment: string
  bucket: string
  baseline: ApprovedMediaBaseline
  signature: string
}

export type ReviewRecord = { envelope: Envelope; media: MediaAttestation }

export function attestationFields(m: Omit<MediaAttestation, "signature">): (string | number)[] {
  const b = m.baseline
  return [m.jobId, m.environment, m.bucket, b.kind, b.articleId, b.objectKey, b.approvedSha256, b.byteLength, b.contentType, b.baselineSource]
}

export function reviewRowId(jobId: string): string {
  return `ev-r11-review-${jobId}`
}

export async function readReviewRecord(query: Query, jobId: string): Promise<ReviewRecord | null> {
  const result = await query(
    `SELECT payload FROM "AiJob" WHERE id=$1 AND type=$2 AND status='approved'`,
    [reviewRowId(jobId), R11_REVIEW_TYPE],
  )
  const raw = result.rows[0]?.payload
  if (!raw) return null
  const record = (typeof raw === "string" ? JSON.parse(raw) : raw) as ReviewRecord
  return record?.envelope && record.media ? record : null
}

export type VerifiedReview = { approval: Approved; baseline: Readonly<ApprovedMediaBaseline> }

export async function verifyReviewRecord(
  jobId: string,
  record: ReviewRecord | null,
  scope: { environment: string; bucket: string },
  now: () => number,
): Promise<VerifiedReview | null> {
  if (!record) return null
  const approval = await signedReview(async () => record.envelope, now)(jobId)
  if (!approval) return null
  if (!publicationDescriptionIncludesDirection(approval.description)) return null
  const m = record.media
  const valid = validateApprovedBaseline(m.baseline)
  if (!valid.ok) return null
  const b = valid.baseline
  if (
    m.jobId !== jobId ||
    m.environment !== scope.environment ||
    m.bucket !== scope.bucket ||
    b.kind !== approval.kind ||
    b.articleId !== approval.articleId ||
    b.objectKey !== approval.objectKey ||
    b.approvedSha256 !== approval.approvedSha256
  ) {
    return null
  }
  if (!verifyDirectorMediaAttestation(attestationFields({ ...m, baseline: b }), m.signature)) return null
  return { approval, baseline: b }
}
