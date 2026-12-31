/**
 * EV-OPS-08F operational acceptance.
 * Synthetic fixtures and mocked providers only. No live publications,
 * uploads, credentials, or frozen-article mutation.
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
import { verifyBoundMediaIntegrity } from "../../lib/publishing/bound-media-integrity"
import {
  assessWebsiteInvitation,
  websiteInvitationGateReason,
  WEBSITE_INVITATION_ENFORCEMENT_ENV,
} from "../../lib/editorial/website-invitation"
import {
  canonicalArticleUrl,
  checkArticleLink,
  isLegacyCategoryArticleUrl,
} from "../../lib/social/x-publish-policy"
import { fromAdelaideWallClock, instantToAdelaideWallClock } from "../../lib/publishing/adelaide-time"
import { classifyUnattendedSchedule } from "../../lib/publishing/unattended-schedule"
import {
  classifyDestinationOutcome,
  reportBMayPassFromClassifiedOutcomes,
} from "../../lib/publishing/destination-outcome"
import {
  EIGHT_DESTINATION_IDS,
  runSyntheticCloudLifecycle,
} from "../../lib/publishing/synthetic-cloud-lifecycle"
import { runFailureMatrixSmoke } from "../../lib/publishing/synthetic-failure-matrix"
import { generateReportA, generateReportB } from "../../lib/publishing/reports"
import { buildScheduledPublishSummary } from "../../lib/publishing/scheduled-publish-summary"
import { InMemoryMediaStagingStore, sha256Bytes } from "../../lib/youtube/cloud-staging"
import { buildLaptopIndependentYoutubePlan } from "../../lib/youtube/cloud-staging/laptop-independent-youtube"
import {
  classifyMissingProviderReceipt,
  reconcileInterruptedYoutubeUpload,
  tryClaimSpecificYoutubeJob,
  YOUTUBE_UPLOAD_LONG_JOB,
  YOUTUBE_UPLOAD_SHORTS_JOB,
} from "../../lib/youtube/cloud-jobs"
import { assessYoutubeCredentialReadiness } from "../../lib/youtube/credential-readiness"
import { shouldBlockRetry } from "../../lib/publishing/channel-execution-guard"
import { guardLongFormReupload, guardShortsReupload } from "../../lib/youtube/recovery/duplicate-guards"
import type { YoutubeWorkerJob, YoutubeWorkerStore } from "../../lib/youtube/worker/media-worker"
import type { PublishDueArticlesResult } from "../../lib/publishing/publish-due-articles"

const scheduledFor = "2026-12-16T20:30:00.000Z"
const articleId = "synthetic-08f-article"
const readerBody =
  "A polished reader-facing reflection.\n\nFor more Bible teachings and reflections, visit https://www.echoesandvisions.com/."

const HISTORICAL_PRICE_OF_PURPOSE = {
  articleId: "cmxhcire7000008l729wh2syr",
  contentFingerprint: "b17c62c45ec2d45a53ddc7e0eea34f9603162ab10d82163686945a31f9cd8647",
  packageFingerprint: "67094b8c3444951a4a7352e3090b2407d4cb454cbdc637c4bdbd17ea481331bc",
  scheduledFor: "2026-12-16T20:30:00.000Z",
} as const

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
    xContent: `Read ${canonicalArticleUrl("synthetic-fixture")}`,
    linkedinContent: `Read ${canonicalArticleUrl("synthetic-fixture")}`,
    newsletterSubject: "subj",
    newsletterPreview: "prev",
    newsletterBody: "body",
    channels: ["x", "youtube", "youtube-shorts"],
    liveScheduledFor: scheduledFor,
    youtubeAssetFingerprint: "b".repeat(64),
    youtubeShortsAssetFingerprint: "c".repeat(64),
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
    youtubeAssetFingerprint: row.youtubeAssetFingerprint,
    youtubeShortsAssetFingerprint: row.youtubeShortsAssetFingerprint,
  })
  const approval: IndependentApprovalEvidence = {
    approvalId: "approval-08f-1",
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

function matchesWhere(job: YoutubeWorkerJob, where: Record<string, unknown>): boolean {
  if (typeof where.id === "string" && job.id !== where.id) return false
  if (where.status !== undefined && job.status !== where.status) return false
  if (typeof where.type === "string" && job.type !== where.type) return false
  const scheduledAt = (where.scheduledAt as { lte?: Date } | undefined)?.lte
  if (scheduledAt) {
    if (job.scheduledAt == null) return false
    if (new Date(job.scheduledAt).getTime() > scheduledAt.getTime()) return false
  }
  if (where.claimedBy !== undefined && job.claimedBy !== where.claimedBy) return false
  return true
}

function createJobStore(seed: YoutubeWorkerJob[]): YoutubeWorkerStore & { jobs: YoutubeWorkerJob[] } {
  const jobs = seed.map((job) => ({ ...job, payload: job.payload ? { ...job.payload } : job.payload }))
  return {
    jobs,
    aiJob: {
      findFirst: async ({ where }) => jobs.find((job) => matchesWhere(job, where)) ?? null,
      updateMany: async ({ where, data }) => {
        const job = jobs.find((item) => matchesWhere(item, where))
        if (!job) return { count: 0 }
        Object.assign(job, data)
        return { count: 1 }
      },
      update: async ({ where, data }) => {
        const job = jobs.find((item) => item.id === where.id)
        if (!job) throw new Error("missing job")
        Object.assign(job, data)
        return job
      },
    },
    operationalEvent: {
      create: async () => ({}),
    },
  }
}

function authorisedUploadJob(
  overrides: Partial<YoutubeWorkerJob> & { id: string; type: string },
): YoutubeWorkerJob {
  return {
    status: "queued",
    scheduledAt: new Date(scheduledFor),
    payload: {
      articleId,
      packageFingerprint: "a".repeat(64),
      authorised: true,
    },
    ...overrides,
  }
}

describe("EV-OPS-08F M2 bound fingerprint integrity", () => {
  it("accepts independently approved content, package, and schedule values", () => {
    const row = candidate()
    const { approval, bound } = approvedPair(row)
    const result = verifyBoundFingerprintIntegrity({
      approval,
      bound,
      candidate: row,
      presentedCredentialBinding: "cred-bind-1",
    })
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.retainedScheduledFor).toBe(scheduledFor)
  })

  it("rejects missing, mismatched, stale, and self-reported fingerprints", () => {
    const row = candidate()
    const { approval, bound, contentFingerprint, packageFingerprint } = approvedPair(row)
    expect(
      verifyBoundFingerprintIntegrity({
        approval: null,
        bound,
        candidate: row,
        presentedCredentialBinding: "cred-bind-1",
      }),
    ).toEqual({ ok: false, reason: "missing_approval_evidence" })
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
    expect(
      verifyBoundFingerprintIntegrity({
        approval,
        bound,
        candidate: row,
        presentedCredentialBinding: "stale",
      }),
    ).toEqual({ ok: false, reason: "stale_or_mismatched_credentials_or_approval" })
    expect(
      verifyBoundFingerprintIntegrity({
        approval,
        bound: { ...bound, scheduledFor: "2026-12-17T20:30:00.000Z" },
        candidate: row,
        presentedCredentialBinding: "cred-bind-1",
      }),
    ).toEqual({ ok: false, reason: "incorrect_bound_schedule" })
  })

  it("preserves the bound schedule after the live column is nulled", () => {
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

  it("verifies independently approved media SHA-256 from recomputed bytes", () => {
    const bytes = new TextEncoder().encode("synthetic-08f-long")
    const approved = sha256Bytes(bytes)
    expect(
      verifyBoundMediaIntegrity({
        independentlyApprovedSha256: approved,
        bytes,
      }).ok,
    ).toBe(true)
    expect(
      verifyBoundMediaIntegrity({
        independentlyApprovedSha256: approved,
        bytes,
        selfReportedExpectedSha256: approved,
        selfReportedObservedSha256: approved,
      }),
    ).toEqual({ ok: false, reason: "self_reported_expected_or_observed_rejected" })
    expect(
      verifyBoundMediaIntegrity({
        independentlyApprovedSha256: null,
        bytes,
      }),
    ).toEqual({ ok: false, reason: "missing_approved_sha256" })
    expect(
      verifyBoundMediaIntegrity({
        independentlyApprovedSha256: "d".repeat(64),
        bytes,
      }),
    ).toEqual({ ok: false, reason: "approved_sha256_mismatch" })
  })

  it("keeps historical Price of Purpose bound values inspect-only", () => {
    expect(HISTORICAL_PRICE_OF_PURPOSE.contentFingerprint).toHaveLength(64)
    expect(HISTORICAL_PRICE_OF_PURPOSE.packageFingerprint).toHaveLength(64)
    expect(HISTORICAL_PRICE_OF_PURPOSE.scheduledFor).toBe(scheduledFor)
    expect(articleContentIsReaderFacing(readerBody)).toBe(true)
    expect(
      articleContentIsReaderFacing(`${readerBody}\n\ncontentFingerprint=abc I1 scaffolding`),
    ).toBe(false)
  })
})

describe("EV-OPS-08F M3 editorial and canonical URL gates", () => {
  it("requires a closing website invitation for future articles", () => {
    expect(assessWebsiteInvitation(readerBody)).toBeNull()
    expect(assessWebsiteInvitation("No invitation here.")?.code).toBe("missing_website_invitation")
    expect(
      websiteInvitationGateReason("No invitation here.", {
        [WEBSITE_INVITATION_ENFORCEMENT_ENV]: "1",
      }),
    ).toMatch(/missing_website_invitation/)
    expect(websiteInvitationGateReason("No invitation here.", {})).toBeNull()
  })

  it("accepts only canonical /blog/{slug} links and rejects legacy category URLs", () => {
    const slug = "synthetic-fixture"
    const canonical = canonicalArticleUrl(slug)
    expect(canonical).toBe("https://www.echoesandvisions.com/blog/synthetic-fixture")
    expect(checkArticleLink(`Read ${canonical}`, slug)).toEqual({ ok: true })
    expect(
      checkArticleLink(`Read https://www.echoesandvisions.com/blog/ai-tools/${slug}`, slug),
    ).toEqual({ ok: false, code: "incorrect_article_link" })
    expect(
      checkArticleLink(
        `Read ${canonical} and https://www.echoesandvisions.com/faith/${slug}`,
        slug,
      ),
    ).toEqual({ ok: false, code: "incorrect_article_link" })
    expect(isLegacyCategoryArticleUrl(`https://www.echoesandvisions.com/faith/${slug}`, slug)).toBe(
      true,
    )
  })
})

describe("EV-OPS-08F M4 eight mocked destinations", () => {
  it("prepares, stages, and reconciles all eight destinations without live providers", async () => {
    const longBytes = new TextEncoder().encode("long-08f")
    const shortsBytes = new TextEncoder().encode("shorts-08f")
    const thumbBytes = new TextEncoder().encode("thumb-08f")
    const ytStore = createJobStore([
      authorisedUploadJob({ id: "job-long-08f", type: YOUTUBE_UPLOAD_LONG_JOB }),
      authorisedUploadJob({ id: "job-shorts-08f", type: YOUTUBE_UPLOAD_SHORTS_JOB }),
    ])
    const result = await runSyntheticCloudLifecycle({
      staging: new InMemoryMediaStagingStore(),
      youtubeStore: ytStore,
      workerId: "08f-worker",
      preferPrivatePublishAt: true,
      fixture: {
        articleId,
        title: "Synthetic eight",
        slug: "synthetic-eight",
        contentFingerprint: "a".repeat(64),
        packageFingerprint: "b".repeat(64),
        scheduledForUtc: scheduledFor,
        adelaideWallClock: "Thursday 17 December 2026, 7:00 am ACDT",
        applicationPinCommit: "6437fc92",
        applicationDeploymentId: "dpl_synthetic_08f",
        monitorCheckoutSha: "297352d2",
        destinations: [...EIGHT_DESTINATION_IDS],
        closingInvitationPresent: true,
        media: { longForm: longBytes, shorts: shortsBytes, thumbnail: thumbBytes },
        providerReceipts: {
          website: "site-ok",
          x: "tweet-1",
          newsletter: "nl-1",
          linkedin: "li-1",
          threads: "th-1",
          facebook: "fb-1",
        },
        youtube: {
          longOutcome: "SUCCESS",
          shortsOutcome: "SUCCESS",
          longVideoId: "long-vid",
          shortsVideoId: "shorts-vid",
        },
        now: new Date(scheduledFor),
      },
    })
    expect(result.summaryDestinationCount).toBe(8)
    expect(result.laptopIndependentPaths).toBe(true)
    expect(result.destinations).toHaveLength(8)
    expect(result.reportADecision).toBe("PASS")
  })
})

describe("EV-OPS-08F M5 laptop-independent YouTube", () => {
  it("prepares a zero-spend plan and keeps R2 deferred", () => {
    const plan = buildLaptopIndependentYoutubePlan()
    expect(plan.laptopRequiredAtPublication).toBe(false)
    expect(plan.resourcesCreated).toBe(false)
    expect(plan.spendIncurredAud).toBe(0)
    expect(plan.primaryStaging).toBe("private_supabase_video_masters")
    expect(plan.approvedMediaSha256Required).toBe(true)
    expect(plan.r2.resourcesCreated).toBe(false)
    expect(plan.genuineExternalDecisions.length).toBeGreaterThan(0)
  })
})

describe("EV-OPS-08F M6 scheduling and unattended operation", () => {
  it("preserves exact Adelaide ACDT and ACST instants and rejects a skipped DST hour", () => {
    const acdt = fromAdelaideWallClock("2026-12-17T07:00")
    const acst = fromAdelaideWallClock("2026-06-17T07:00")
    const skipped = fromAdelaideWallClock("2026-10-04T02:30")
    expect(acdt.ok && acdt.date.toISOString()).toBe("2026-12-16T20:30:00.000Z")
    expect(acst.ok && acst.date.toISOString()).toBe("2026-06-16T21:30:00.000Z")
    expect(skipped.ok).toBe(false)
    if (acdt.ok) expect(instantToAdelaideWallClock(acdt.date)).toBe("2026-12-17T07:00")
  })

  it("rejects early work, executes at due time, and recovers a miss once without republishing", () => {
    expect(
      classifyUnattendedSchedule({
        now: new Date("2026-12-16T20:29:59.000Z"),
        scheduledFor,
      }),
    ).toMatchObject({ class: "early_rejected", mayExecute: false })
    expect(
      classifyUnattendedSchedule({
        now: new Date(scheduledFor),
        scheduledFor,
      }),
    ).toMatchObject({ class: "due", mayExecute: true })
    expect(
      classifyUnattendedSchedule({
        now: new Date("2026-12-16T21:00:00.000Z"),
        scheduledFor,
      }),
    ).toMatchObject({ class: "missed_recovery", mayExecute: true })
    expect(
      classifyUnattendedSchedule({
        now: new Date("2026-12-16T21:00:00.000Z"),
        scheduledFor,
        publishedAt: "2026-12-16T20:30:27.000Z",
      }),
    ).toMatchObject({ class: "already_published", mayExecute: false })
  })

  it("lets only one concurrent worker claim a YouTube job", async () => {
    const store = createJobStore([
      authorisedUploadJob({ id: "job-long-claim", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const args = {
      store,
      jobId: "job-long-claim",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: articleId,
      expectedPackageFingerprint: "a".repeat(64),
      now: new Date(scheduledFor),
    } as const
    const first = await tryClaimSpecificYoutubeJob({ ...args, workerId: "worker-a" })
    const second = await tryClaimSpecificYoutubeJob({ ...args, workerId: "worker-b" })
    expect(first.claimed).toBe(true)
    expect(second.claimed).toBe(false)
  })

  it("blocks duplicate retry, expired credentials, missing receipts, and interrupted uploads", () => {
    expect(
      shouldBlockRetry({ existingExternalId: "tweet-1" }).block,
    ).toBe(true)
    expect(guardLongFormReupload({ youtubeVideoId: "long-1" }).duplicate).toBe(true)
    expect(guardShortsReupload({ shortsVideoId: "shorts-1" }).duplicate).toBe(true)
    expect(
      assessYoutubeCredentialReadiness({
        cloudSecrets: {
          clientIdPresent: true,
          clientSecretPresent: true,
          refreshTokenPresent: true,
        },
        lastKnownGrantState: "invalid_grant",
      }).pass,
    ).toBe(false)
    expect(
      classifyMissingProviderReceipt({ claimed: true, providerVideoId: null }),
    ).toBe("missing_provider_receipt")
    const interrupted = reconcileInterruptedYoutubeUpload({
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      post: {},
      attempt: {
        jobId: "job-int",
        kind: YOUTUBE_UPLOAD_LONG_JOB,
        articleId,
        providerVideoId: null,
        submittedToProvider: true,
        interrupted: true,
        recordedAt: scheduledFor,
      },
    })
    expect(interrupted.action).toBe("mark_ambiguous")
    const matrix = runFailureMatrixSmoke()
    expect(matrix.every((row) => row.blindRetryForbidden)).toBe(true)
    expect(matrix.map((row) => row.scenario)).toEqual(
      expect.arrayContaining([
        "expired_credentials",
        "missing_media",
        "stale_package_fp",
        "partial_destination_success",
        "interrupted_upload",
      ]),
    )
  })
})

describe("EV-OPS-08F M7 Report A and Report B classifications", () => {
  it("does not infer SUCCESS from schedule, queue, worker exit, or a missing receipt", () => {
    expect(classifyDestinationOutcome({ outcome: "scheduled" }).class).toBe("PENDING")
    expect(classifyDestinationOutcome({ outcome: "queued" }).class).toBe("PENDING")
    expect(classifyDestinationOutcome({ outcome: "worker_exit_ok" }).class).toBe("PENDING")
    expect(classifyDestinationOutcome({ outcome: "SUCCESS" }).class).toBe("UNKNOWN")
    expect(
      classifyDestinationOutcome({
        outcome: "SUCCESS",
        providerReceiptId: "tweet-1",
        simulated: true,
      }),
    ).toMatchObject({ class: "SUCCESS", simulated: true, liveSuccess: false })
    expect(classifyDestinationOutcome({ outcome: "failed" }).class).toBe("FAILED")
    expect(classifyDestinationOutcome({ outcome: "blocked" }).class).toBe("BLOCKED")
    expect(classifyDestinationOutcome({ outcome: "invalid_grant" }).class).toBe("UNAVAILABLE")
    expect(classifyDestinationOutcome({ outcome: "missing_provider_receipt" }).class).toBe(
      "UNKNOWN",
    )
  })

  it("keeps simulated eight-destination success from granting live Report B PASS", () => {
    const simulated = EIGHT_DESTINATION_IDS.map((destination) =>
      classifyDestinationOutcome({
        outcome: "SUCCESS",
        providerReceiptId: `${destination}-sim`,
        simulated: true,
      }),
    )
    expect(reportBMayPassFromClassifiedOutcomes(simulated)).toBe(false)

    const reportA = generateReportA({
      fixture: {
        articleId,
        title: "Synthetic",
        slug: "synthetic-eight",
        scheduledForUtc: scheduledFor,
        adelaideWallClock: "Thursday 17 December 2026, 7:00 am ACDT",
        contentFingerprint: "a".repeat(64),
        packageFingerprint: "b".repeat(64),
        destinations: [...EIGHT_DESTINATION_IDS],
        applicationPinCommit: "6437fc92",
        applicationDeploymentId: "dpl_synthetic_08f",
        stagingVerify: { longForm: true, shorts: true, thumbnail: true },
      },
      generatedAt: scheduledFor,
    })
    expect(reportA.decision).toBe("PASS")

    const emptyResult = {
      invocationId: "inv-08f",
      source: "synthetic",
      startedAt: scheduledFor,
      finishedAt: scheduledFor,
      publishedIds: [],
      skippedItems: [],
      failedItems: [],
      xOutcomes: [],
      linkedinOutcomes: [],
      newsletterOutcomes: [],
      threadsOutcomes: [],
      facebookOutcomes: [],
    } as PublishDueArticlesResult
    const summary = buildScheduledPublishSummary({ result: emptyResult })
    const reportB = generateReportB({
      fixture: {
        articleId,
        title: "Synthetic",
        slug: "synthetic-eight",
        canonicalUrl: canonicalArticleUrl("synthetic-eight"),
        publishedAt: scheduledFor,
        applicationPinCommit: "6437fc92",
        applicationDeploymentId: "dpl_synthetic_08f",
        monitorCheckoutSha: "297352d2",
        websiteHttpStatus: 200,
        closingInvitationPresent: true,
        contentFingerprint: "a".repeat(64),
        packageFingerprint: "b".repeat(64),
        expectedContentFingerprint: "a".repeat(64),
        expectedPackageFingerprint: "b".repeat(64),
        summary,
      },
      generatedAt: scheduledFor,
    })
    expect(reportB.decision).not.toBe("PASS")
  })
})
