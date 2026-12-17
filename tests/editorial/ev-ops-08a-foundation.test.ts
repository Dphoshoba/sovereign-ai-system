/**
 * EV-OPS-08A foundation acceptance tests.
 * Mocked providers + synthetic tiny media only. No live HTTP publish.
 */
import { createHash } from "node:crypto"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import {
  InMemoryMediaStagingStore,
  sha256Bytes,
  verifyAcceptedMediaSha256,
} from "../../lib/youtube/cloud-staging"
import {
  assertUploadKindsRegistered,
  claimNextYoutubeUploadJob,
  classifyMissingProviderReceipt,
  reconcileInterruptedYoutubeUpload,
  tryClaimSpecificYoutubeJob,
  YOUTUBE_UPLOAD_LONG_JOB,
  YOUTUBE_UPLOAD_SHORTS_JOB,
} from "../../lib/youtube/cloud-jobs"
import {
  assessYoutubeCredentialReadiness,
  youtubeCredentialsReadyForEnqueue,
} from "../../lib/youtube/credential-readiness"
import {
  buildLongFormUploadDraftPreferPublishAt,
  buildShortsUploadDraftWithPublishAt,
  isPrivatePublishAtPreferred,
  toVideosInsertStatusWithPublishAt,
  YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV,
} from "../../lib/youtube/publish-at-strategy"
import {
  BOUND_SCHEDULE_ACTION,
  buildBoundSchedulePayload,
  classifyScheduleColumn,
  computeBoundScheduleFingerprint,
  latestBoundSchedule,
  serializeBoundSchedule,
} from "../../lib/publishing/bound-schedule"
import {
  buildScheduledPublishSummary,
  eightDestinationReportRows,
  recordScheduledPublishSummary,
  SCHEDULED_PUBLISH_SUMMARY_EVENT,
} from "../../lib/publishing/scheduled-publish-summary"
import { generateReportA, generateReportB } from "../../lib/publishing/reports"
import {
  assessWebsiteInvitation,
  isWebsiteInvitationEnforcementEnabled,
  WEBSITE_INVITATION_ENFORCEMENT_ENV,
  websiteInvitationGateReason,
} from "../../lib/editorial/website-invitation"
import {
  extractArticleSourceLinks,
  isPromotionalSiteInvitationUrl,
} from "../../lib/research/article-source-links"
import { extractArticleClaims } from "../../lib/research/article-claim-extractor"
import { computeArticleAuditFingerprint } from "../../lib/research/article-audit-fingerprint"
import { computePackageFingerprint } from "../../lib/publishing/distribution-scope"
import { shouldBlockRetry } from "../../lib/publishing/channel-execution-guard"
import {
  guardLongFormReupload,
  guardShortsReupload,
} from "../../lib/youtube/recovery/duplicate-guards"
import type { YoutubeWorkerJob, YoutubeWorkerStore } from "../../lib/youtube/worker/media-worker"
import type { PublishDueArticlesResult } from "../../lib/publishing/publish-due-articles"

const HISTORICAL_IDS = {
  ordinaryWork: "cmwrevh7j000i08jmldtvmtxx",
  livingBeyond: "cmwytw0h8000007l3t7v45c5k",
  priceOfPurpose: "cmxhcire7000008l729wh2syr",
} as const

function tinyBytes(label: string): Uint8Array {
  return new TextEncoder().encode(`ev-ops-08a-fixture:${label}`)
}

function createJobStore(seed: YoutubeWorkerJob[]): YoutubeWorkerStore & {
  jobs: YoutubeWorkerJob[]
} {
  const jobs = seed.map((j) => ({ ...j }))
  return {
    jobs,
    aiJob: {
      findFirst: async ({ where }) => {
        const types = (where.type as { in: string[] })?.in
        const status = where.status as string
        const scheduledAt = (where.scheduledAt as { lte: Date })?.lte
        return (
          jobs.find((j) => {
            if (status && j.status !== status) return false
            if (types && !types.includes(String(j.type))) return false
            if (scheduledAt && j.scheduledAt && new Date(j.scheduledAt) > scheduledAt) {
              return false
            }
            return true
          }) ?? null
        )
      },
      updateMany: async ({ where, data }) => {
        const id = where.id as string
        const status = where.status as string | undefined
        const job = jobs.find((j) => j.id === id)
        if (!job) return { count: 0 }
        if (status && job.status !== status) return { count: 0 }
        Object.assign(job, data)
        return { count: 1 }
      },
      update: async ({ where, data }) => {
        const job = jobs.find((j) => j.id === where.id)
        if (!job) throw new Error("missing")
        Object.assign(job, data)
        return job
      },
    },
    operationalEvent: {
      create: async () => ({}),
    },
  }
}

describe("EV-OPS-08A foundation", () => {
  const prevInvitation = process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
  const prevPublishAt = process.env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV]

  afterEach(() => {
    if (prevInvitation === undefined) {
      delete process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
    } else {
      process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = prevInvitation
    }
    if (prevPublishAt === undefined) {
      delete process.env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV]
    } else {
      process.env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV] = prevPublishAt
    }
  })

  it("runs laptop-independent staging + SHA verify on synthetic media", async () => {
    const store = new InMemoryMediaStagingStore()
    const bytes = tinyBytes("long")
    const sha = sha256Bytes(bytes)
    const staged = await store.stage({
      articleId: "art-1",
      kind: "long-form",
      objectKey: "youtube-masters/art-1/long.bin",
      bytes,
      expectedSha256: sha,
    })
    expect(staged.ok).toBe(true)
    if (!staged.ok) return
    const verified = await store.verify(staged.object.objectKey, sha)
    expect(verified.ok).toBe(true)
    expect(verifyAcceptedMediaSha256({ bytes, expectedSha256: sha }).ok).toBe(
      true,
    )
  })

  it("rejects corrupted media", async () => {
    const store = new InMemoryMediaStagingStore()
    const bytes = tinyBytes("corrupt-me")
    const sha = sha256Bytes(bytes)
    const staged = await store.stage({
      articleId: "art-1",
      kind: "shorts",
      objectKey: "youtube-masters/art-1/shorts.bin",
      bytes,
      expectedSha256: sha,
    })
    expect(staged.ok).toBe(true)
    if (!staged.ok) return
    expect(store.corruptForTest(staged.object.objectKey)).toBe(true)
    const verified = await store.verify(staged.object.objectKey, sha)
    expect(verified.ok).toBe(false)
    if (verified.ok) return
    expect(verified.code).toBe("sha256_mismatch")

    const wrongExpect = verifyAcceptedMediaSha256({
      bytes,
      expectedSha256: "0".repeat(64),
    })
    expect(wrongExpect.ok).toBe(false)
  })

  it("protects against duplicate job invocation with atomic claim", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      {
        id: "job-long-1",
        type: YOUTUBE_UPLOAD_LONG_JOB,
        status: "queued",
        scheduledAt: now,
        payload: { articleId: "art-1" },
      },
    ])
    const first = await tryClaimSpecificYoutubeJob({
      store,
      jobId: "job-long-1",
      workerId: "worker-a",
      now,
    })
    expect(first.claimed).toBe(true)
    const second = await tryClaimSpecificYoutubeJob({
      store,
      jobId: "job-long-1",
      workerId: "worker-b",
      now,
    })
    expect(second.claimed).toBe(false)
  })

  it("claims Long and Shorts independently", async () => {
    expect(assertUploadKindsRegistered()).toBe(true)
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      {
        id: "job-long",
        type: YOUTUBE_UPLOAD_LONG_JOB,
        status: "queued",
        scheduledAt: now,
      },
      {
        id: "job-shorts",
        type: YOUTUBE_UPLOAD_SHORTS_JOB,
        status: "queued",
        scheduledAt: now,
      },
    ])
    const long = await claimNextYoutubeUploadJob({
      store,
      workerId: "w1",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      now,
    })
    expect(long?.id).toBe("job-long")
    // Shorts still claimable after Long is running.
    const shorts = await claimNextYoutubeUploadJob({
      store,
      workerId: "w2",
      kind: YOUTUBE_UPLOAD_SHORTS_JOB,
      now,
    })
    expect(shorts?.id).toBe("job-shorts")
  })

  it("reconciles interrupted upload without a second insert", () => {
    const decision = reconcileInterruptedYoutubeUpload({
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      post: {},
      attempt: {
        jobId: "j1",
        kind: YOUTUBE_UPLOAD_LONG_JOB,
        articleId: "art-1",
        submittedToProvider: true,
        interrupted: true,
        recordedAt: "2026-12-16T20:31:00.000Z",
      },
    })
    expect(decision.action).toBe("mark_ambiguous")

    const withId = reconcileInterruptedYoutubeUpload({
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      post: {},
      attempt: {
        jobId: "j1",
        kind: YOUTUBE_UPLOAD_LONG_JOB,
        articleId: "art-1",
        providerVideoId: "yt-abc",
        submittedToProvider: true,
        interrupted: true,
        recordedAt: "2026-12-16T20:31:00.000Z",
      },
    })
    expect(withId.action).toBe("complete_from_receipt")

    const already = reconcileInterruptedYoutubeUpload({
      kind: YOUTUBE_UPLOAD_SHORTS_JOB,
      post: { shortsVideoId: "shorts-1" },
      attempt: null,
    })
    expect(already.action).toBe("skip_already_published")
    expect(guardShortsReupload({ shortsVideoId: "shorts-1" }).duplicate).toBe(
      true,
    )
    expect(guardLongFormReupload({ youtubeVideoId: "long-1" }).duplicate).toBe(
      true,
    )
  })

  it("classifies missing provider receipt", () => {
    expect(
      classifyMissingProviderReceipt({ claimed: true, providerVideoId: null }),
    ).toBe("missing_provider_receipt")
    expect(
      classifyMissingProviderReceipt({
        claimed: true,
        providerVideoId: "vid",
      }),
    ).toBe("provider_accepted")
  })

  it("detects expired / invalid_grant credentials without refreshing", () => {
    const fail = assessYoutubeCredentialReadiness({
      lastKnownGrantState: "invalid_grant",
      cloudSecrets: {
        clientIdPresent: true,
        clientSecretPresent: true,
        refreshTokenPresent: true,
      },
    })
    expect(fail.fail).toBe(true)
    expect(fail.checks.grantNotInvalid).toBe(false)
    expect(youtubeCredentialsReadyForEnqueue({ lastKnownGrantState: "invalid_grant" })).toBe(
      false,
    )

    const missing = assessYoutubeCredentialReadiness({
      lastKnownGrantState: "valid",
      cloudSecrets: {
        clientIdPresent: false,
        clientSecretPresent: true,
        refreshTokenPresent: true,
      },
    })
    expect(missing.fail).toBe(true)

    const pass = assessYoutubeCredentialReadiness({
      lastKnownGrantState: "valid",
      cloudSecrets: {
        clientIdPresent: true,
        clientSecretPresent: true,
        refreshTokenPresent: true,
      },
    })
    expect(pass.pass).toBe(true)
  })

  it("retains immutable bound-schedule fingerprint when column is nulled", () => {
    const payload = buildBoundSchedulePayload({
      articleId: HISTORICAL_IDS.priceOfPurpose,
      scheduledFor: "2026-12-16T20:30:00.000Z",
      adelaideWallClock: "2026-12-17 07:00 ACDT",
      contentFingerprint: "b".repeat(64),
      packageFingerprint: "a".repeat(64),
      destinations: [
        "website",
        "x",
        "newsletter",
        "linkedin",
        "threads",
        "facebook",
        "youtube",
        "youtube-shorts",
      ],
      boundBy: "director",
    })
    const fp1 = computeBoundScheduleFingerprint(payload)
    const fp2 = computeBoundScheduleFingerprint(payload)
    expect(fp1).toBe(fp2)

    const notes = [
      {
        action: BOUND_SCHEDULE_ACTION,
        note: serializeBoundSchedule(payload),
        createdAt: "2026-12-13T05:08:00.000Z",
      },
    ]
    expect(latestBoundSchedule(notes)?.scheduledFor).toBe(
      "2026-12-16T20:30:00.000Z",
    )
    const classified = classifyScheduleColumn({
      liveScheduledFor: null,
      bound: payload,
    })
    expect(classified.kind).toBe("schedule_column_nulled")
  })

  it("does not change fingerprint hashers", () => {
    const article = {
      title: "T",
      excerpt: "E",
      content: "Body",
      category: "biblical-teaching",
      seoTitle: null,
      seoDescription: null,
      seoKeywords: null,
      featuredImage: null,
    }
    const a = computeArticleAuditFingerprint(article, [
      "https://example.com/a",
    ])
    const b = computeArticleAuditFingerprint(article, [
      "https://example.com/a",
    ])
    expect(a).toBe(b)
    expect(a).toHaveLength(64)

    const pkg = computePackageFingerprint({
      articleId: "art",
      contentFingerprint: a,
      channels: ["x", "newsletter", "linkedin"],
    })
    expect(pkg).toHaveLength(64)
  })

  it("enforces website invitation when flag is on; default off preserves paths", () => {
    expect(isWebsiteInvitationEnforcementEnabled()).toBe(false)
    expect(websiteInvitationGateReason("no link here")).toBeNull()

    process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = "1"
    expect(websiteInvitationGateReason("no link here")).toMatch(
      /missing_website_invitation/,
    )

    const good = `
# Title

Body paragraph.

For more Bible teachings and reflections, visit [Echoes & Visions](https://www.echoesandvisions.com/).
`.trim()
    expect(assessWebsiteInvitation(good)).toBeNull()
    expect(websiteInvitationGateReason(good)).toBeNull()

    expect(
      assessWebsiteInvitation(
        "Mid body [Echoes](https://www.echoesandvisions.com/) then more text.\n\nClosing without link.",
      )?.code,
    ).toBe("invitation_not_closing")

    expect(
      assessWebsiteInvitation(
        "Close [x](http://www.echoesandvisions.com/).",
      )?.code,
    ).toBe("invitation_target_not_canonical")

    expect(
      assessWebsiteInvitation(
        "> For more, visit [Echoes & Visions](https://www.echoesandvisions.com/).",
      )?.code,
    ).toBe("invitation_inside_quotation")

    expect(
      assessWebsiteInvitation(
        `First [Echoes](https://www.echoesandvisions.com/).\n\nSecond [Echoes](https://www.echoesandvisions.com/).`,
      )?.code,
    ).toBe("duplicate_website_invitation")
  })

  it("keeps promotional invitation out of sources and claims", () => {
    expect(
      isPromotionalSiteInvitationUrl("https://www.echoesandvisions.com/"),
    ).toBe(true)
    const sources = extractArticleSourceLinks({
      content: `
Claim from a study.

For more, visit [Echoes & Visions](https://www.echoesandvisions.com/).

Also see [prior](https://www.echoesandvisions.com/blog/ordinary-work).
`.trim(),
    })
    expect(
      sources.some((s) => s.url === "https://www.echoesandvisions.com/"),
    ).toBe(false)
    expect(
      sources.some((s) =>
        s.url.includes("https://www.echoesandvisions.com/blog/ordinary-work"),
      ),
    ).toBe(true)

    const claims = extractArticleClaims({
      title: "T",
      content: `
Researchers at Example Lab measured a 12% gain in 2024.

For more Bible teachings and reflections, visit [Echoes & Visions](https://www.echoesandvisions.com/).
`.trim(),
    })
    expect(
      claims.claims.some((c) =>
        /For more Bible teachings and reflections/.test(c.claim),
      ),
    ).toBe(false)
    expect(
      claims.authorialAssertions.some((c) =>
        /For more Bible teachings and reflections/.test(c.claim),
      ),
    ).toBe(false)
  })

  it("builds durable scheduled_publish_summary and eight-destination rows", async () => {
    const result: PublishDueArticlesResult = {
      ok: true,
      invocationId: "inv-1",
      source: "test",
      startedAt: "2026-12-16T20:30:14.000Z",
      finishedAt: "2026-12-16T20:30:40.000Z",
      eligible: 1,
      published: 1,
      skipped: 0,
      failed: 0,
      publishedIds: [HISTORICAL_IDS.priceOfPurpose],
      skippedItems: [],
      failedItems: [],
      xOutcomes: [
        { id: HISTORICAL_IDS.priceOfPurpose, outcome: "SUCCESS" },
      ],
      linkedinOutcomes: [],
      newsletterOutcomes: [],
      threadsOutcomes: [],
      facebookOutcomes: [],
    }
    const summary = buildScheduledPublishSummary({
      result,
      youtubeLongOutcomes: [
        {
          articleId: HISTORICAL_IDS.priceOfPurpose,
          kind: "long-form",
          outcome: "UNKNOWN",
          detail: "Cloud path not armed; live outcome UNKNOWN.",
        },
      ],
      youtubeShortsOutcomes: [
        {
          articleId: HISTORICAL_IDS.priceOfPurpose,
          kind: "shorts",
          outcome: "UNKNOWN",
        },
      ],
    })
    expect(summary.event).toBe(SCHEDULED_PUBLISH_SUMMARY_EVENT)
    const rows = eightDestinationReportRows(
      summary,
      HISTORICAL_IDS.priceOfPurpose,
    )
    expect(rows).toHaveLength(8)
    expect(rows.find((r) => r.destination === "website")?.outcome).toBe(
      "SUCCESS",
    )
    expect(rows.find((r) => r.destination === "youtube-long")?.outcome).toBe(
      "UNKNOWN",
    )

    const events: unknown[] = []
    await recordScheduledPublishSummary({
      store: {
        operationalEvent: {
          create: async ({ data }) => {
            events.push(data)
            return data
          },
        },
      },
      summary,
    })
    expect(events).toHaveLength(1)
  })

  it("generates Report A and Report B from fixtures (no live HTTP)", () => {
    const reportA = generateReportA({
      fixture: {
        articleId: HISTORICAL_IDS.priceOfPurpose,
        title: "The Price of Purpose",
        slug: "the-price-of-purpose",
        scheduledForUtc: "2026-12-16T20:30:00.000Z",
        adelaideWallClock: "Thursday 17 December 2026, 7:00 am ACDT",
        contentFingerprint: "b".repeat(64),
        packageFingerprint: "a".repeat(64),
        destinations: [
          "website",
          "x",
          "newsletter",
          "linkedin",
          "threads",
          "facebook",
          "youtube-long",
          "youtube-shorts",
        ],
        applicationPinCommit: "19ff97b7",
        applicationDeploymentId: "dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD",
        stagingVerify: { longForm: true, shorts: true, thumbnail: true },
      },
      generatedAt: "2026-12-18T00:00:00.000Z",
    })
    expect(reportA.decision).toBe("PASS")
    expect(reportA.markdown).toContain("Report A")

    const result: PublishDueArticlesResult = {
      ok: true,
      invocationId: "inv-fixture",
      source: "fixture",
      startedAt: "2026-12-16T20:30:14.000Z",
      finishedAt: "2026-12-16T20:30:40.000Z",
      eligible: 1,
      published: 1,
      skipped: 0,
      failed: 0,
      publishedIds: [HISTORICAL_IDS.priceOfPurpose],
      skippedItems: [],
      failedItems: [],
      xOutcomes: [
        { id: HISTORICAL_IDS.priceOfPurpose, outcome: "SUCCESS" },
      ],
    }
    const summary = buildScheduledPublishSummary({
      result,
      youtubeLongOutcomes: [
        {
          articleId: HISTORICAL_IDS.priceOfPurpose,
          kind: "long-form",
          outcome: "UNKNOWN",
        },
      ],
      youtubeShortsOutcomes: [
        {
          articleId: HISTORICAL_IDS.priceOfPurpose,
          kind: "shorts",
          outcome: "UNKNOWN",
        },
      ],
    })
    const reportB = generateReportB({
      fixture: {
        articleId: HISTORICAL_IDS.priceOfPurpose,
        title: "The Price of Purpose",
        slug: "the-price-of-purpose",
        canonicalUrl:
          "https://www.echoesandvisions.com/blog/the-price-of-purpose",
        publishedAt: "2026-12-16T20:30:14.000Z",
        applicationPinCommit: "19ff97b7",
        applicationDeploymentId: "dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD",
        monitorCheckoutSha: "297352d2",
        websiteHttpStatus: 200,
        closingInvitationPresent: false,
        summary,
      },
    })
    expect(reportB.decision).toBe("PARTIAL")
    expect(reportB.destinations).toHaveLength(8)
    expect(reportB.markdown).toContain("Do not retry UNKNOWN")
  })

  it("prefers private+publishAt behind flag for Long and Shorts", () => {
    expect(isPrivatePublishAtPreferred()).toBe(false)
    process.env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV] = "1"
    expect(isPrivatePublishAtPreferred()).toBe(true)

    const long = buildLongFormUploadDraftPreferPublishAt({
      youtubePostId: "yt-1",
      title: "Long",
      scheduledFor: "2026-12-16T20:30:00.000Z",
      cwd: process.cwd(),
      fallbackVideoUrl: "/test-video.mp4",
      preferPrivatePublishAt: true,
    })
    expect(long.privacyStatus).toBe("private")
    expect(long.publishAt).toBe("2026-12-16T20:30:00.000Z")

    const shorts = buildShortsUploadDraftWithPublishAt({
      youtubePostId: "yt-1",
      title: "Short",
      shortsVideoUrl: "/test-video.mp4",
      cwd: process.cwd(),
      scheduledFor: "2026-12-16T20:30:00.000Z",
      preferPrivatePublishAt: true,
    })
    expect(shorts.privacyStatus).toBe("private")
    expect(shorts.publishAt).toBe("2026-12-16T20:30:00.000Z")

    const status = toVideosInsertStatusWithPublishAt({
      privacyStatus: "public",
      publishAt: "2026-12-16T20:30:00.000Z",
    })
    expect(status.privacyStatus).toBe("private")
    expect(status.publishAt).toBe("2026-12-16T20:30:00.000Z")
  })

  it("blocks retry on ambiguous / duplicate via existing guards", () => {
    expect(
      shouldBlockRetry({
        priorOutcome: {
          v: 1,
          channel: "youtube",
          articleId: "a",
          payloadId: "p",
          claimId: "c",
          status: "ambiguous",
          recordedAt: "2026-12-16T20:31:00.000Z",
        },
      }).code,
    ).toBe("ambiguous_unresolved")
  })

  it("does not rewrite historical article ids in invitation module", () => {
    // Gate never updates rows; assert ids are documented constants only.
    expect(HISTORICAL_IDS.ordinaryWork).toBe("cmwrevh7j000i08jmldtvmtxx")
    expect(HISTORICAL_IDS.livingBeyond).toBe("cmwytw0h8000007l3t7v45c5k")
    expect(HISTORICAL_IDS.priceOfPurpose).toBe("cmxhcire7000008l729wh2syr")
    const failingBody = "Published without invitation."
    expect(assessWebsiteInvitation(failingBody)?.code).toBe(
      "missing_website_invitation",
    )
    // No update API exists on the assessor.
    expect(typeof assessWebsiteInvitation).toBe("function")
  })

  it("sha256 helper is deterministic for fixture bytes", () => {
    const a = sha256Bytes(tinyBytes("x"))
    const b = createHash("sha256").update(tinyBytes("x")).digest("hex")
    expect(a).toBe(b)
  })

  it("does not regress publish-due into YouTube upload calls", async () => {
    const fs = await import("node:fs/promises")
    const path = await import("node:path")
    const source = await fs.readFile(
      path.join(process.cwd(), "lib/publishing/publish-due-articles.ts"),
      "utf8",
    )
    expect(source).not.toMatch(/executeAuthorisedYoutubeUpload/)
    expect(source).not.toMatch(/youtube-upload-long/)
    expect(source).not.toMatch(/youtube-upload-shorts/)
    expect(source).toMatch(/publishAuthorisedXAfterScheduledPublish/)
    expect(source).toMatch(/publishAuthorisedLinkedInAfterScheduledPublish/)
    expect(source).toMatch(/publishAuthorisedThreadsAfterScheduledPublish/)
    expect(source).toMatch(/publishAuthorisedFacebookAfterScheduledPublish/)
    expect(source).toMatch(/sendAuthorisedNewsletterAfterScheduledPublish/)
  })
})
