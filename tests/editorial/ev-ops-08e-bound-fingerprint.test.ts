/**
 * EV-OPS-08E M5 — bound fingerprint integrity.
 * Synthetic fixtures only. Hashers unchanged. No live articles.
 */
import { describe, expect, it } from "vitest"
import { computeArticleAuditFingerprint } from "../../lib/research/article-audit-fingerprint"
import { computePackageFingerprint } from "../../lib/publishing/distribution-scope"
import { buildBoundSchedulePayload } from "../../lib/publishing/bound-schedule"
import {
  articleContentIsReaderFacing,
  verifyBoundFingerprintIntegrity,
  type BoundFingerprintCandidate,
  type IndependentApprovalEvidence,
} from "../../lib/publishing/bound-fingerprint-integrity"

const articleId = "synthetic-08e-article"
const scheduledFor = "2026-12-16T20:30:00.000Z"
const readerBody =
  "A polished reader-facing reflection.\n\nFor more Bible teachings and reflections, visit https://www.echoesandvisions.com/."

function candidate(
  overrides: Partial<BoundFingerprintCandidate> = {},
): BoundFingerprintCandidate {
  return {
    articleId,
    article: {
      title: "Synthetic fixture",
      excerpt: "Excerpt",
      content: readerBody,
      category: "faith",
      seoTitle: "Synthetic fixture",
      seoDescription: "Excerpt",
      seoKeywords: "faith",
    },
    sourceUrls: ["https://example.test/source"],
    featuredImage: "https://example.test/image.png",
    seoTitle: "Synthetic fixture",
    seoDescription: "Excerpt",
    seoKeywords: "faith",
    xContent: "x",
    linkedinContent: "li",
    newsletterSubject: "subj",
    newsletterPreview: "prev",
    newsletterBody: "body",
    channels: ["website", "x"],
    liveScheduledFor: scheduledFor,
    ...overrides,
  }
}

function approvedPair(row: BoundFingerprintCandidate) {
  const contentFingerprint = computeArticleAuditFingerprint(row.article, row.sourceUrls)
  const packageFingerprint = computePackageFingerprint({
    articleId: row.articleId,
    contentFingerprint,
    featuredImage: row.featuredImage,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    seoKeywords: row.seoKeywords,
    xContent: row.xContent,
    linkedinContent: row.linkedinContent,
    newsletterSubject: row.newsletterSubject,
    newsletterPreview: row.newsletterPreview,
    newsletterBody: row.newsletterBody,
    channels: row.channels,
    scheduledFor,
  })
  const approval: IndependentApprovalEvidence = {
    approvalId: "approval-08e-1",
    approvedBy: "director-fixture",
    approvedAt: "2026-12-16T19:00:00.000Z",
    contentFingerprint,
    packageFingerprint,
    scheduledFor,
    articleId,
    credentialBinding: "cred-bind-1",
  }
  const bound = buildBoundSchedulePayload({
    articleId,
    scheduledFor,
    contentFingerprint,
    packageFingerprint,
    destinations: ["website", "x"],
    boundBy: "director-fixture",
    boundAt: "2026-12-16T19:05:00.000Z",
  })
  return { approval, bound, contentFingerprint, packageFingerprint }
}

describe("EV-OPS-08E M5 bound fingerprint integrity", () => {
  it("accepts independently approved values recomputed from candidate content", () => {
    const row = candidate()
    const { approval, bound } = approvedPair(row)
    const result = verifyBoundFingerprintIntegrity({
      approval,
      bound,
      candidate: row,
      presentedCredentialBinding: "cred-bind-1",
    })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.retainedScheduledFor).toBe(scheduledFor)
      expect(result.scheduleClass).toBe("bound_intact")
    }
  })

  it("preserves the original schedule identity after publishing nulls the live column", () => {
    const row = candidate({ liveScheduledFor: null })
    const { approval, bound } = approvedPair(row)
    const result = verifyBoundFingerprintIntegrity({
      approval,
      bound,
      candidate: row,
      presentedCredentialBinding: "cred-bind-1",
    })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.retainedScheduledFor).toBe(scheduledFor)
      expect(result.scheduleClass).toBe("schedule_column_nulled")
    }
  })

  it("rejects missing approval evidence", () => {
    const row = candidate()
    const { bound } = approvedPair(row)
    expect(
      verifyBoundFingerprintIntegrity({
        approval: null,
        bound,
        candidate: row,
        presentedCredentialBinding: "cred-bind-1",
      }),
    ).toEqual({ ok: false, reason: "missing_approval_evidence" })
  })

  it("rejects self-reported expected and observed values", () => {
    const row = candidate()
    const { approval, bound, contentFingerprint, packageFingerprint } = approvedPair(row)
    expect(
      verifyBoundFingerprintIntegrity({
        approval,
        bound,
        candidate: row,
        presentedCredentialBinding: "cred-bind-1",
        selfReportedExpected: { contentFingerprint, packageFingerprint },
        selfReportedObserved: { contentFingerprint, packageFingerprint },
      }),
    ).toEqual({ ok: false, reason: "self_reported_expected_or_observed_rejected" })
  })

  it("rejects modified content", () => {
    const row = candidate()
    const { approval, bound } = approvedPair(row)
    const modified = candidate({
      article: { ...row.article, content: `${readerBody}\n\nChanged paragraph.` },
    })
    expect(
      verifyBoundFingerprintIntegrity({
        approval,
        bound,
        candidate: modified,
        presentedCredentialBinding: "cred-bind-1",
      }),
    ).toEqual({ ok: false, reason: "modified_content" })
  })

  it("rejects modified package identity", () => {
    const row = candidate()
    const { approval, bound } = approvedPair(row)
    expect(
      verifyBoundFingerprintIntegrity({
        approval,
        bound,
        candidate: candidate({ featuredImage: "https://example.test/other.png" }),
        presentedCredentialBinding: "cred-bind-1",
      }),
    ).toEqual({ ok: false, reason: "modified_package_identity" })
  })

  it("rejects an incorrect bound schedule", () => {
    const row = candidate()
    const { approval, bound } = approvedPair(row)
    expect(
      verifyBoundFingerprintIntegrity({
        approval,
        bound: { ...bound, scheduledFor: "2026-12-17T20:30:00.000Z" },
        candidate: row,
        presentedCredentialBinding: "cred-bind-1",
      }),
    ).toEqual({ ok: false, reason: "incorrect_bound_schedule" })
  })

  it("rejects stale or mismatched credentials or approvals", () => {
    const row = candidate()
    const { approval, bound } = approvedPair(row)
    expect(
      verifyBoundFingerprintIntegrity({
        approval,
        bound,
        candidate: row,
        presentedCredentialBinding: "cred-bind-stale",
      }),
    ).toEqual({ ok: false, reason: "stale_or_mismatched_credentials_or_approval" })
  })

  it("requires Article.content to remain reader-facing", () => {
    expect(articleContentIsReaderFacing(readerBody)).toBe(true)
    expect(
      articleContentIsReaderFacing(`${readerBody}\n\ncontentFingerprint=abc I1 scaffolding`),
    ).toBe(false)
    const row = candidate({
      article: {
        ...candidate().article,
        content: `${readerBody}\n\npackageFingerprint internal`,
      },
    })
    const { approval, bound } = approvedPair(candidate())
    expect(
      verifyBoundFingerprintIntegrity({
        approval,
        bound,
        candidate: row,
        presentedCredentialBinding: "cred-bind-1",
      }),
    ).toEqual({ ok: false, reason: "article_content_not_reader_facing" })
  })
})
