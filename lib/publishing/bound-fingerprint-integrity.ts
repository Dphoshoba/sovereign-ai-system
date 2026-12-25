/**
 * Bound fingerprint integrity (EV-OPS-08E).
 * Expected values must be independently approved. Observed values are recomputed
 * from candidate content. Self-reported expected/observed pairs cannot pass.
 * Hashers remain computeArticleAuditFingerprint and computePackageFingerprint.
 */

import {
  computeArticleAuditFingerprint,
  type AuditableArticleState,
} from "../research/article-audit-fingerprint"
import {
  computePackageFingerprint,
  type DistributionChannel,
} from "./distribution-scope"
import {
  classifyScheduleColumn,
  type BoundSchedulePayload,
} from "./bound-schedule"

export type IndependentApprovalEvidence = {
  approvalId: string
  approvedBy: string
  approvedAt: string
  contentFingerprint: string
  packageFingerprint: string
  scheduledFor: string
  articleId: string
  credentialBinding: string
}

export type BoundFingerprintCandidate = {
  articleId: string
  article: AuditableArticleState
  sourceUrls: string[]
  featuredImage: string | null
  seoTitle: string | null
  seoDescription: string | null
  seoKeywords: string | null
  xContent: string | null
  linkedinContent: string | null
  newsletterSubject: string | null
  newsletterPreview: string | null
  newsletterBody: string | null
  channels: DistributionChannel[]
  liveScheduledFor: string | null
  threadsContent?: string | null
  facebookContent?: string | null
  youtubeAssetFingerprint?: string | null
  youtubeShortsAssetFingerprint?: string | null
}

export type BoundFingerprintIntegrityInput = {
  approval: IndependentApprovalEvidence | null
  bound: BoundSchedulePayload | null
  candidate: BoundFingerprintCandidate
  presentedCredentialBinding: string
  /** Rejected if the caller tries to supply both sides of the comparison. */
  selfReportedExpected?: { contentFingerprint?: string; packageFingerprint?: string }
  selfReportedObserved?: { contentFingerprint?: string; packageFingerprint?: string }
}

export type BoundFingerprintIntegrityResult =
  | {
      ok: true
      contentFingerprint: string
      packageFingerprint: string
      retainedScheduledFor: string
      scheduleClass: "bound_intact" | "schedule_column_nulled"
    }
  | {
      ok: false
      reason: string
    }

const INTERNAL_SCAFFOLDING =
  /\b(I1|I2|contentFingerprint|packageFingerprint|BOUND_SCHEDULE|audit notes?)\b/i

function isSha256(value: string | undefined): value is string {
  return Boolean(value && /^[0-9a-f]{64}$/.test(value))
}

export function articleContentIsReaderFacing(content: string | null | undefined): boolean {
  if (!content || !content.trim()) return false
  return !INTERNAL_SCAFFOLDING.test(content)
}

export function verifyBoundFingerprintIntegrity(
  input: BoundFingerprintIntegrityInput,
): BoundFingerprintIntegrityResult {
  if (input.selfReportedExpected || input.selfReportedObserved) {
    return { ok: false, reason: "self_reported_expected_or_observed_rejected" }
  }

  const approval = input.approval
  if (
    !approval ||
    !approval.approvalId ||
    !approval.approvedBy ||
    !approval.approvedAt ||
    !isSha256(approval.contentFingerprint) ||
    !isSha256(approval.packageFingerprint)
  ) {
    return { ok: false, reason: "missing_approval_evidence" }
  }

  if (!approval.credentialBinding || approval.credentialBinding !== input.presentedCredentialBinding) {
    return { ok: false, reason: "stale_or_mismatched_credentials_or_approval" }
  }

  if (approval.articleId !== input.candidate.articleId) {
    return { ok: false, reason: "modified_package_identity" }
  }

  if (!articleContentIsReaderFacing(input.candidate.article.content)) {
    return { ok: false, reason: "article_content_not_reader_facing" }
  }

  if (!input.bound) {
    return { ok: false, reason: "incorrect_bound_schedule" }
  }

  if (input.bound.articleId !== input.candidate.articleId) {
    return { ok: false, reason: "modified_package_identity" }
  }

  if (input.bound.scheduledFor !== approval.scheduledFor) {
    return { ok: false, reason: "incorrect_bound_schedule" }
  }

  const schedule = classifyScheduleColumn({
    liveScheduledFor: input.candidate.liveScheduledFor,
    bound: input.bound,
  })
  if (schedule.kind === "mismatch" || schedule.kind === "missing_bound_schedule") {
    return { ok: false, reason: "incorrect_bound_schedule" }
  }

  const retainedScheduledFor =
    schedule.kind === "schedule_column_nulled"
      ? schedule.retainedScheduledFor
      : schedule.scheduledFor

  const contentFingerprint = computeArticleAuditFingerprint(
    input.candidate.article,
    input.candidate.sourceUrls,
  )
  const packageFingerprint = computePackageFingerprint({
    articleId: input.candidate.articleId,
    contentFingerprint,
    featuredImage: input.candidate.featuredImage,
    seoTitle: input.candidate.seoTitle,
    seoDescription: input.candidate.seoDescription,
    seoKeywords: input.candidate.seoKeywords,
    xContent: input.candidate.xContent,
    linkedinContent: input.candidate.linkedinContent,
    newsletterSubject: input.candidate.newsletterSubject,
    newsletterPreview: input.candidate.newsletterPreview,
    newsletterBody: input.candidate.newsletterBody,
    channels: input.candidate.channels,
    scheduledFor: retainedScheduledFor,
    threadsContent: input.candidate.threadsContent,
    facebookContent: input.candidate.facebookContent,
    youtubeAssetFingerprint: input.candidate.youtubeAssetFingerprint,
    youtubeShortsAssetFingerprint: input.candidate.youtubeShortsAssetFingerprint,
  })

  if (contentFingerprint !== approval.contentFingerprint) {
    return { ok: false, reason: "modified_content" }
  }
  if (
    packageFingerprint !== approval.packageFingerprint ||
    input.bound.contentFingerprint !== approval.contentFingerprint ||
    input.bound.packageFingerprint !== approval.packageFingerprint
  ) {
    return { ok: false, reason: "modified_package_identity" }
  }

  return {
    ok: true,
    contentFingerprint,
    packageFingerprint,
    retainedScheduledFor,
    scheduleClass: schedule.kind,
  }
}
