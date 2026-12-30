/**
 * Queue one Director-signed YouTube package for the EV-R11 executor.
 * Runs with an operator database identity; the executor role cannot call it.
 */

import { leadMs } from "../cloud-executor/approved-dispatch"
import type { Query } from "../cloud-executor/queue-pass"
import { resolveBinding, type R11Environment } from "./credentials"
import { R11_MAX_ADVANCE_MS } from "./executor"
import { R11_REVIEW_TYPE, reviewRowId, verifyReviewRecord, type ReviewRecord } from "./review-store"
import { isYoutubeUploadRetired } from "../retirement"

/** Upload window opens this long before publishAt, leaving room for scheduler delay. */
export const R11_UPLOAD_ADVANCE_MS = 6 * 60 * 60_000

export function uploadOpensAt(publishAt: string, now: number): string {
  const due = Date.parse(publishAt)
  if (!Number.isFinite(due) || due <= now + leadMs) throw new Error("schedule_window_closed")
  return new Date(Math.max(now, due - Math.min(R11_UPLOAD_ADVANCE_MS, R11_MAX_ADVANCE_MS))).toISOString()
}

export async function enqueueApprovedPackage(q: Query, environment: R11Environment, record: ReviewRecord, now: number = Date.now()): Promise<string> {
  const binding = resolveBinding(environment)
  const jobId = record?.envelope?.approval?.jobId
  if (typeof jobId !== "string" || !/^[\w-]{1,128}$/.test(jobId)) throw new Error("approval_rejected")
  const verified = await verifyReviewRecord(jobId, record, { environment, bucket: binding.bucket }, () => now)
  if (!verified) throw new Error("approval_rejected")
  const a = verified.approval
  const opensAt = uploadOpensAt(a.publishAt, now)
  const at = new Date(now).toISOString()
  await q("BEGIN ISOLATION LEVEL SERIALIZABLE", [])
  try {
    await q("SET LOCAL TIME ZONE 'UTC'", [])
    const post = await q(`SELECT id, "uploadStatus" FROM "YouTubePost" WHERE id=$1 AND "articleId"=$2 AND "scheduledFor"=$3 FOR UPDATE`, [a.postId, a.articleId, a.publishAt])
    if (post.rowCount !== 1) throw new Error("post_schedule_mismatch")
    const uploadStatus = post.rows[0]?.uploadStatus
    if (isYoutubeUploadRetired(typeof uploadStatus === "string" ? uploadStatus : null)) throw new Error("post_retired")
    await q(
      `INSERT INTO "AiJob"(id,type,status,payload,"scheduledAt","createdAt","updatedAt") VALUES ($1,$2,'approved',$3,$4,$4,$4)`,
      [reviewRowId(jobId), R11_REVIEW_TYPE, JSON.stringify(record), at],
    )
    await q(
      `INSERT INTO "AiJob"(id,type,status,payload,"scheduledAt","createdAt","updatedAt") VALUES ($1,$2,'queued',$3,$4,$5,$5)`,
      [jobId, a.kind, JSON.stringify({ executor: "EV-OPS-09", authorised: true, articleId: a.articleId, youtubePostId: a.postId, packageFingerprint: a.packageFingerprint }), opensAt, at],
    )
    await q("COMMIT", [])
    return jobId
  } catch (error) {
    await q("ROLLBACK", [])
    throw error instanceof Error && (error.message === "post_schedule_mismatch" || error.message === "post_retired") ? error : new Error("enqueue_rejected")
  }
}

export async function revokeApproval(q: Query, jobId: string, now: number = Date.now()): Promise<boolean> {
  const result = await q(
    `UPDATE "AiJob" SET status='revoked',"updatedAt"=$3 WHERE id=$1 AND type=$2 AND status='approved'`,
    [reviewRowId(jobId), R11_REVIEW_TYPE, new Date(now).toISOString()],
  )
  return result.rowCount === 1
}
