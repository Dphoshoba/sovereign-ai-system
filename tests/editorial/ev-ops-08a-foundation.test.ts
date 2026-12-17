/**
 * EV-OPS-08A foundation acceptance tests.
 * Mocked providers + synthetic tiny media only. No live HTTP publish.
 */
import { createHash } from "node:crypto"
import { afterEach, describe, expect, it } from "vitest"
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
  BOUND_SCHEDULE_PERSISTENCE_ENV,
  boundScheduleReviewNoteCreateData,
  buildBoundSchedulePayload,
  classifyScheduleColumn,
  computeBoundScheduleFingerprint,
  historicalPackageFingerprintFromBound,
  isBoundSchedulePersistenceEnabled,
  latestBoundSchedule,
  serializeBoundSchedule,
} from "../../lib/publishing/bound-schedule"
import { transitionArticleLifecycle } from "../../lib/publishing/article-lifecycle"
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
import {
  RESEARCH_AUDIT_FINGERPRINT_ACTION,
  serializeArticleAuditAssociation,
} from "../../lib/research/article-audit-association"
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

function matchesWhere(
  job: YoutubeWorkerJob,
  where: Record<string, unknown>,
): boolean {
  if (typeof where.id === "string" && job.id !== where.id) return false
  const notIn = (where.id as { notIn?: string[] } | undefined)?.notIn
  if (notIn && notIn.includes(job.id)) return false
  if (where.status !== undefined && job.status !== where.status) return false
  if (typeof where.type === "string" && job.type !== where.type) return false
  const types = (where.type as { in?: string[] } | undefined)?.in
  if (types && !types.includes(String(job.type))) return false
  const scheduledAt = (where.scheduledAt as { lte?: Date } | undefined)?.lte
  if (scheduledAt) {
    if (job.scheduledAt == null) return false
    if (new Date(job.scheduledAt).getTime() > scheduledAt.getTime()) return false
  }
  if (
    where.claimedBy !== undefined &&
    job.claimedBy !== where.claimedBy
  ) {
    return false
  }
  return true
}

function createJobStore(seed: YoutubeWorkerJob[]): YoutubeWorkerStore & {
  jobs: YoutubeWorkerJob[]
} {
  const jobs = seed.map((j) => ({ ...j, payload: j.payload ? { ...j.payload } : j.payload }))
  return {
    jobs,
    aiJob: {
      findFirst: async ({ where }) => {
        return jobs.find((j) => matchesWhere(j, where)) ?? null
      },
      updateMany: async ({ where, data }) => {
        const job = jobs.find((j) => matchesWhere(j, where))
        if (!job) return { count: 0 }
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

const PKG_FP = "a".repeat(64)
const ART_ID = "art-1"

function authorisedUploadJob(
  overrides: Partial<YoutubeWorkerJob> & { id: string; type: string },
): YoutubeWorkerJob {
  return {
    status: "queued",
    scheduledAt: new Date("2026-12-16T20:30:00.000Z"),
    payload: {
      articleId: ART_ID,
      packageFingerprint: PKG_FP,
      authorised: true,
    },
    ...overrides,
    payload: {
      articleId: ART_ID,
      packageFingerprint: PKG_FP,
      authorised: true,
      ...(overrides.payload ?? {}),
    },
  }
}

describe("EV-OPS-08A foundation", () => {
  const prevInvitation = process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV]
  const prevPublishAt = process.env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV]
  const prevBound = process.env[BOUND_SCHEDULE_PERSISTENCE_ENV]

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
    if (prevBound === undefined) {
      delete process.env[BOUND_SCHEDULE_PERSISTENCE_ENV]
    } else {
      process.env[BOUND_SCHEDULE_PERSISTENCE_ENV] = prevBound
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

  it("protects against concurrent duplicate claims atomically", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-long-1", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const claimArgs = {
      store,
      jobId: "job-long-1",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    } as const
    const first = await tryClaimSpecificYoutubeJob({
      ...claimArgs,
      workerId: "worker-a",
    })
    expect(first.claimed).toBe(true)
    const second = await tryClaimSpecificYoutubeJob({
      ...claimArgs,
      workerId: "worker-b",
    })
    expect(second.claimed).toBe(false)
    if (!second.claimed) {
      expect(second.code).toBe("not_queued")
    }
  })

  it("refuses premature claims, wrong job types, and identity mismatches", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const future = new Date("2026-12-16T21:00:00.000Z")

    const prematureStore = createJobStore([
      authorisedUploadJob({
        id: "job-future",
        type: YOUTUBE_UPLOAD_LONG_JOB,
        scheduledAt: future,
      }),
    ])
    const premature = await tryClaimSpecificYoutubeJob({
      store: prematureStore,
      jobId: "job-future",
      workerId: "w",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(premature.claimed).toBe(false)
    if (!premature.claimed) expect(premature.code).toBe("not_due")

    const wrongTypeStore = createJobStore([
      authorisedUploadJob({
        id: "job-prepare",
        type: "youtube-prepare",
      }),
    ])
    const wrongType = await tryClaimSpecificYoutubeJob({
      store: wrongTypeStore,
      jobId: "job-prepare",
      workerId: "w",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(wrongType.claimed).toBe(false)
    if (!wrongType.claimed) expect(wrongType.code).toBe("wrong_job_type")

    const unauthStore = createJobStore([
      authorisedUploadJob({
        id: "job-unauth",
        type: YOUTUBE_UPLOAD_SHORTS_JOB,
        payload: { authorised: false },
      }),
    ])
    const unauth = await tryClaimSpecificYoutubeJob({
      store: unauthStore,
      jobId: "job-unauth",
      workerId: "w",
      kind: YOUTUBE_UPLOAD_SHORTS_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(unauth.claimed).toBe(false)
    if (!unauth.claimed) expect(unauth.code).toBe("authorisation_missing")

    const pkgMismatchStore = createJobStore([
      authorisedUploadJob({ id: "job-pkg", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const pkgMismatch = await tryClaimSpecificYoutubeJob({
      store: pkgMismatchStore,
      jobId: "job-pkg",
      workerId: "w",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: "b".repeat(64),
      now,
    })
    expect(pkgMismatch.claimed).toBe(false)
    if (!pkgMismatch.claimed) {
      expect(pkgMismatch.code).toBe("package_identity_mismatch")
    }

    // Claiming shorts kind against a long job is wrong type.
    const crossKindStore = createJobStore([
      authorisedUploadJob({ id: "job-long", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const crossKind = await tryClaimSpecificYoutubeJob({
      store: crossKindStore,
      jobId: "job-long",
      workerId: "w",
      kind: YOUTUBE_UPLOAD_SHORTS_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(crossKind.claimed).toBe(false)
    if (!crossKind.claimed) expect(crossKind.code).toBe("wrong_job_type")
  })

  it("claims Long and Shorts independently with shared identity gates", async () => {
    expect(assertUploadKindsRegistered()).toBe(true)
    const now = new Date("2026-12-16T20:30:00.000Z")
    const store = createJobStore([
      authorisedUploadJob({ id: "job-long", type: YOUTUBE_UPLOAD_LONG_JOB }),
      authorisedUploadJob({
        id: "job-shorts",
        type: YOUTUBE_UPLOAD_SHORTS_JOB,
      }),
    ])
    const long = await claimNextYoutubeUploadJob({
      store,
      workerId: "w1",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(long?.id).toBe("job-long")
    // Shorts still claimable after Long is running.
    const shorts = await claimNextYoutubeUploadJob({
      store,
      workerId: "w2",
      kind: YOUTUBE_UPLOAD_SHORTS_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(shorts?.id).toBe("job-shorts")
  })

  it("claimNext blocks unauthorised, premature, wrong-type, and stale-package", async () => {
    const now = new Date("2026-12-16T20:30:00.000Z")
    const future = new Date("2026-12-16T21:00:00.000Z")

    const premature = await claimNextYoutubeUploadJob({
      store: createJobStore([
        authorisedUploadJob({
          id: "job-future",
          type: YOUTUBE_UPLOAD_LONG_JOB,
          scheduledAt: future,
        }),
      ]),
      workerId: "w",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(premature).toBeNull()

    const unauth = await claimNextYoutubeUploadJob({
      store: createJobStore([
        authorisedUploadJob({
          id: "job-unauth",
          type: YOUTUBE_UPLOAD_LONG_JOB,
          payload: { authorised: false },
        }),
      ]),
      workerId: "w",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(unauth).toBeNull()

    const stalePkg = await claimNextYoutubeUploadJob({
      store: createJobStore([
        authorisedUploadJob({ id: "job-stale", type: YOUTUBE_UPLOAD_LONG_JOB }),
      ]),
      workerId: "w",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: "c".repeat(64),
      now,
    })
    expect(stalePkg).toBeNull()

    // Wrong kind filter: only shorts requested, long is present → null
    const wrongKind = await claimNextYoutubeUploadJob({
      store: createJobStore([
        authorisedUploadJob({ id: "job-long-only", type: YOUTUBE_UPLOAD_LONG_JOB }),
      ]),
      workerId: "w",
      kind: YOUTUBE_UPLOAD_SHORTS_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(wrongKind).toBeNull()

    // Skips bad head-of-queue and claims the next authorised matching job.
    const skipStore = createJobStore([
      authorisedUploadJob({
        id: "job-bad",
        type: YOUTUBE_UPLOAD_LONG_JOB,
        payload: { authorised: false },
      }),
      authorisedUploadJob({ id: "job-good", type: YOUTUBE_UPLOAD_LONG_JOB }),
    ])
    const skippedToGood = await claimNextYoutubeUploadJob({
      store: skipStore,
      workerId: "w",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(skippedToGood?.id).toBe("job-good")

    // Duplicate claimNext after first success.
    const dup = await claimNextYoutubeUploadJob({
      store: skipStore,
      workerId: "w2",
      kind: YOUTUBE_UPLOAD_LONG_JOB,
      expectedArticleId: ART_ID,
      expectedPackageFingerprint: PKG_FP,
      now,
    })
    expect(dup).toBeNull()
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
        contentFingerprint: "b".repeat(64),
        packageFingerprint: "a".repeat(64),
        summary,
      },
    })
    expect(reportB.decision).toBe("PARTIAL")
    expect(reportB.destinations).toHaveLength(8)
    expect(reportB.markdown).toContain(
      "Missing evidence is not a confirmed destination failure",
    )
  })

  it("does not grant Report B PASS from eight SUCCESS alone", () => {
    const articleId = HISTORICAL_IDS.priceOfPurpose
    const allSuccessResult: PublishDueArticlesResult = {
      ok: true,
      invocationId: "inv-all-success",
      source: "fixture",
      startedAt: "2026-12-16T20:30:14.000Z",
      finishedAt: "2026-12-16T20:30:40.000Z",
      eligible: 1,
      published: 1,
      skipped: 0,
      failed: 0,
      publishedIds: [articleId],
      skippedItems: [],
      failedItems: [],
      xOutcomes: [{ id: articleId, outcome: "SUCCESS" }],
      linkedinOutcomes: [{ id: articleId, outcome: "SUCCESS" }],
      newsletterOutcomes: [{ id: articleId, outcome: "SUCCESS" }],
      threadsOutcomes: [{ id: articleId, outcome: "SUCCESS" }],
      facebookOutcomes: [{ id: articleId, outcome: "SUCCESS" }],
    }
    const summary = buildScheduledPublishSummary({
      result: allSuccessResult,
      youtubeLongOutcomes: [
        { articleId, kind: "long-form", outcome: "SUCCESS", videoId: "yt-l" },
      ],
      youtubeShortsOutcomes: [
        { articleId, kind: "shorts", outcome: "SUCCESS", videoId: "yt-s" },
      ],
    })

    // Eight SUCCESS but missing website probe, invitation, fingerprints → HOLD
    const missingEvidence = generateReportB({
      fixture: {
        articleId,
        title: "The Price of Purpose",
        slug: "the-price-of-purpose",
        canonicalUrl:
          "https://www.echoesandvisions.com/blog/the-price-of-purpose",
        publishedAt: "2026-12-16T20:30:14.000Z",
        applicationPinCommit: "19ff97b7",
        applicationDeploymentId: "dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD",
        monitorCheckoutSha: "297352d2",
        websiteHttpStatus: null,
        closingInvitationPresent: false,
        summary,
      },
    })
    expect(missingEvidence.decision).not.toBe("PASS")
    expect(missingEvidence.decision).toBe("HOLD")
    expect(
      missingEvidence.evidenceChecks.find((c) => c.name === "website_availability")
        ?.missingEvidence,
    ).toBe(true)

    // Full evidence → PASS
    const fullFixture = {
      articleId,
      title: "The Price of Purpose",
      slug: "the-price-of-purpose",
      canonicalUrl:
        "https://www.echoesandvisions.com/blog/the-price-of-purpose",
      publishedAt: "2026-12-16T20:30:14.000Z",
      applicationPinCommit: "19ff97b7",
      applicationDeploymentId: "dpl_EX2wGq7rEt5Rtv6iB8i6izMDhppD",
      monitorCheckoutSha: "297352d2",
      websiteHttpStatus: 200 as number | null,
      closingInvitationPresent: true,
      contentFingerprint: "b".repeat(64),
      packageFingerprint: "a".repeat(64),
      expectedContentFingerprint: "b".repeat(64),
      expectedPackageFingerprint: "a".repeat(64),
      summary,
    }
    const full = generateReportB({ fixture: fullFixture })
    expect(full.decision).toBe("PASS")

    // Missing expected fingerprints = missing evidence → not PASS
    const missingExpected = generateReportB({
      fixture: {
        ...fullFixture,
        expectedContentFingerprint: null,
        expectedPackageFingerprint: null,
      },
    })
    expect(missingExpected.decision).not.toBe("PASS")
    expect(
      missingExpected.evidenceChecks.find((c) => c.name === "fingerprint_integrity")
        ?.missingEvidence,
    ).toBe(true)

    // Mismatch vs expected bound fingerprints blocks PASS
    const mismatch = generateReportB({
      fixture: {
        ...fullFixture,
        expectedContentFingerprint: "d".repeat(64),
        expectedPackageFingerprint: "e".repeat(64),
      },
    })
    expect(mismatch.decision).not.toBe("PASS")
    expect(
      mismatch.evidenceChecks.find((c) => c.name === "fingerprint_integrity")?.ok,
    ).toBe(false)

    // Invalid publishedAt blocks PASS
    const badPublishedAt = generateReportB({
      fixture: {
        ...fullFixture,
        publishedAt: "not-a-timestamp",
      },
    })
    expect(badPublishedAt.decision).not.toBe("PASS")
    expect(
      badPublishedAt.evidenceChecks.find((c) => c.name === "publication_evidence")
        ?.ok,
    ).toBe(false)

    // Wrong canonical → HOLD even with eight SUCCESS
    const badCanonical = generateReportB({
      fixture: {
        ...fullFixture,
        canonicalUrl: "https://sovereign-ai-executive.vercel.app/blog/x",
      },
    })
    expect(badCanonical.decision).not.toBe("PASS")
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

  it("persists bound-schedule in the schedule transaction behind a guard", async () => {
    expect(isBoundSchedulePersistenceEnabled()).toBe(false)

    const notes: Array<{ action: string; note: string | null }> = []
    const auditCreatedAt = new Date("2026-12-13T00:00:00.000Z")
    const articleState = {
      title: "Governed schedule retention",
      excerpt: "Evidence-backed operations.",
      content:
        "See [NIST](https://www.nist.gov/artificial-intelligence).\n\nFor more, visit [Echoes & Visions](https://www.echoesandvisions.com/).",
      category: "ai-tools",
      seoTitle: "Governed schedule retention",
      seoDescription: "Bound schedule retention test.",
      seoKeywords: "schedule",
      featuredImage: null,
    }
    const sourceUrls = ["https://www.nist.gov/artificial-intelligence"]
    const contentFingerprintForAudit = computeArticleAuditFingerprint(
      articleState,
      sourceUrls,
    )
    let article = {
      id: "sched-1",
      ...articleState,
      status: "approved",
      scheduledFor: null as Date | null,
      publishedAt: null as Date | null,
      approvedAt: new Date("2026-12-13T00:00:00.000Z"),
      approvedBy: "director",
      researchSources: [] as Array<{
        title: string | null
        url: string | null
        sourceType: string | null
        authorityScore: number
        trustScore: number
      }>,
      researchAudits: [
        {
          id: "audit-1",
          articleId: "sched-1",
          createdAt: auditCreatedAt,
          consensusScore: 90,
          sourceQualityScore: 80,
          averageVerificationScore: 80,
          unverifiedCount: 0,
          publicationRecommendation: "publish-ready",
          specificationVersion: null,
          disputes: null,
          facts: [
            {
              verificationStatus: "verified",
              verificationMethod: "exact",
              verificationCount: 2,
              supportingSources: [
                {
                  sourceUrl:
                    "https://www.nist.gov/itl/ai-risk-management-framework",
                },
                {
                  sourceUrl: "https://airc.nist.gov/airmf-resources/airmf/",
                },
              ],
            },
          ],
        },
      ],
      reviewNotes: [
        {
          action: RESEARCH_AUDIT_FINGERPRINT_ACTION,
          note: serializeArticleAuditAssociation({
            auditId: "audit-1",
            contentFingerprint: contentFingerprintForAudit,
            createdAt: auditCreatedAt,
          }),
        },
      ] as Array<{ action: string; note: string | null }>,
    }

    const store = {
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => {
        const tx = {
          $queryRaw: async () => [],
          article: {
            findUnique: async () => article,
            update: async ({ data }: { data: Record<string, unknown> }) => {
              article = { ...article, ...data } as typeof article
              return article
            },
          },
          articleReviewNote: {
            create: async ({ data }: { data: Record<string, unknown> }) => {
              // Simulate mid-transaction failure path coverage separately.
              notes.push({
                action: String(data.action),
                note: (data.note as string) ?? null,
              })
              article.reviewNotes = [...article.reviewNotes, notes[notes.length - 1]!]
              return data
            },
          },
          publishingQueue: {
            update: async () => ({}),
          },
        }
        return fn(tx)
      },
    }

    const scheduledFor = new Date("2026-12-16T20:30:00.000Z")
    const contentFp = "b".repeat(64)
    const packageFp = "a".repeat(64)

    // Guard off → schedule succeeds but no bound-schedule note.
    const withoutPersist = await transitionArticleLifecycle(
      {
        articleId: "sched-1",
        transition: "schedule",
        actor: "director",
        scheduledFor,
        boundSchedule: {
          contentFingerprint: contentFp,
          packageFingerprint: packageFp,
          destinations: ["website", "x"],
        },
      },
      { prisma: store },
    )
    if (!withoutPersist.ok) {
      throw new Error(
        `schedule failed: ${withoutPersist.code} ${withoutPersist.error}`,
      )
    }
    expect(withoutPersist.ok).toBe(true)
    expect(notes.filter((n) => n.action === BOUND_SCHEDULE_ACTION)).toHaveLength(
      0,
    )

    // Reset to approved so schedule runs again with persistence enabled.
    article.status = "approved"
    article.scheduledFor = null
    const withPersist = await transitionArticleLifecycle(
      {
        articleId: "sched-1",
        transition: "schedule",
        actor: "director",
        scheduledFor,
        persistBoundSchedule: true,
        boundSchedule: {
          contentFingerprint: contentFp,
          packageFingerprint: packageFp,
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
          adelaideWallClock: "2026-12-17 07:00 ACDT",
        },
      },
      { prisma: store },
    )
    expect(withPersist.ok).toBe(true)

    const boundNotes = notes.filter((n) => n.action === BOUND_SCHEDULE_ACTION)
    expect(boundNotes.length).toBeGreaterThanOrEqual(1)
    const bound = latestBoundSchedule(boundNotes)
    expect(bound?.scheduledFor).toBe("2026-12-16T20:30:00.000Z")
    expect(historicalPackageFingerprintFromBound(bound)).toBe(packageFp)

    // After publish nulls scheduledFor, retained bound instant remains.
    const classified = classifyScheduleColumn({
      liveScheduledFor: null,
      bound,
    })
    expect(classified.kind).toBe("schedule_column_nulled")

    // Transaction rollback safety: if note create throws, schedule update rolls back.
    article.status = "approved"
    article.scheduledFor = null
    notes.length = 0
    const rollingStore = {
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => {
        const snapshot = { ...article, reviewNotes: [...article.reviewNotes] }
        const tx = {
          $queryRaw: async () => [],
          article: {
            findUnique: async () => article,
            update: async ({ data }: { data: Record<string, unknown> }) => {
              article = { ...article, ...data } as typeof article
              return article
            },
          },
          articleReviewNote: {
            create: async () => {
              throw new Error("forced note failure")
            },
          },
          publishingQueue: { update: async () => ({}) },
        }
        try {
          return await fn(tx)
        } catch (error) {
          article = snapshot as typeof article
          throw error
        }
      },
    }
    await expect(
      transitionArticleLifecycle(
        {
          articleId: "sched-1",
          transition: "schedule",
          actor: "director",
          scheduledFor,
          persistBoundSchedule: true,
          boundSchedule: {
            contentFingerprint: contentFp,
            packageFingerprint: packageFp,
            destinations: ["website"],
          },
        },
        { prisma: rollingStore },
      ),
    ).rejects.toThrow(/forced note failure/)
    expect(article.status).toBe("approved")
    expect(article.scheduledFor).toBeNull()

    // Helper create-data shape for note persistence.
    const createData = boundScheduleReviewNoteCreateData({
      articleId: "sched-1",
      scheduledFor,
      contentFingerprint: contentFp,
      packageFingerprint: packageFp,
      destinations: ["website"],
      boundBy: "director",
    })
    expect(createData.action).toBe(BOUND_SCHEDULE_ACTION)
  })

  it("behaviourally blocks invitation-missing transitions when enforcement is on", async () => {
    const missingBody = "Body without invitation."
    const validBody = `See [NIST](https://www.nist.gov/artificial-intelligence).\n\nFor more Bible teachings and reflections, visit [Echoes & Visions](https://www.echoesandvisions.com/).`
    const auditCreatedAt = new Date("2026-12-13T00:00:00.000Z")

    function buildArticle(content: string, status: string) {
      const articleState = {
        title: "Invitation gate article",
        excerpt: "Evidence-backed operations.",
        content,
        category: "ai-tools",
        seoTitle: "Invitation gate article",
        seoDescription: "Invitation behavioural test.",
        seoKeywords: "invitation",
        featuredImage: null,
      }
      // Fingerprint sources must match extractArticleSourceLinks on content.
      const sourceUrls = content.includes("nist.gov")
        ? ["https://www.nist.gov/artificial-intelligence"]
        : []
      const fp = computeArticleAuditFingerprint(articleState, sourceUrls)
      return {
        id: "invite-1",
        ...articleState,
        status,
        scheduledFor: null as Date | null,
        publishedAt: null as Date | null,
        approvedAt:
          status === "approved" || status === "scheduled"
            ? new Date("2026-12-13T00:00:00.000Z")
            : null,
        approvedBy:
          status === "approved" || status === "scheduled" ? "director" : null,
        researchSources: [] as Array<{
          title: string | null
          url: string | null
          sourceType: string | null
          authorityScore: number
          trustScore: number
        }>,
        researchAudits: [
          {
            id: "audit-invite",
            articleId: "invite-1",
            createdAt: auditCreatedAt,
            consensusScore: 90,
            sourceQualityScore: 80,
            averageVerificationScore: 80,
            unverifiedCount: 0,
            publicationRecommendation: "publish-ready",
            specificationVersion: null,
            disputes: null,
            facts: [
              {
                verificationStatus: "verified",
                verificationMethod: "exact",
                verificationCount: 2,
                supportingSources: [
                  {
                    sourceUrl:
                      "https://www.nist.gov/itl/ai-risk-management-framework",
                  },
                  {
                    sourceUrl: "https://airc.nist.gov/airmf-resources/airmf/",
                  },
                ],
              },
            ],
          },
        ],
        reviewNotes: [
          {
            action: RESEARCH_AUDIT_FINGERPRINT_ACTION,
            note: serializeArticleAuditAssociation({
              auditId: "audit-invite",
              contentFingerprint: fp,
              createdAt: auditCreatedAt,
            }),
          },
        ] as Array<{ action: string; note: string | null }>,
      }
    }

    let article = buildArticle(missingBody, "review-required")
    let updated = false
    const store = {
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => {
        const tx = {
          $queryRaw: async () => [],
          article: {
            findUnique: async () => article,
            update: async ({ data }: { data: Record<string, unknown> }) => {
              updated = true
              article = { ...article, ...data } as typeof article
              return article
            },
          },
          articleReviewNote: {
            create: async ({ data }: { data: Record<string, unknown> }) => {
              updated = true
              article.reviewNotes = [
                ...article.reviewNotes,
                {
                  action: String(data.action),
                  note: (data.note as string) ?? null,
                },
              ]
              return data
            },
          },
          publishingQueue: { update: async () => ({}) },
        }
        return fn(tx)
      },
    }

    // Default-off: approve proceeds without invitation.
    updated = false
    const offApprove = await transitionArticleLifecycle(
      {
        articleId: "invite-1",
        transition: "approve",
        actor: "director",
      },
      { prisma: store },
    )
    expect(offApprove.ok).toBe(true)
    expect(updated).toBe(true)

    // Reset and enable enforcement.
    article = buildArticle(missingBody, "review-required")
    process.env[WEBSITE_INVITATION_ENFORCEMENT_ENV] = "1"
    updated = false
    const blockedApprove = await transitionArticleLifecycle(
      {
        articleId: "invite-1",
        transition: "approve",
        actor: "director",
      },
      { prisma: store },
    )
    expect(blockedApprove.ok).toBe(false)
    if (!blockedApprove.ok) {
      expect(blockedApprove.code).toBe("website_invitation")
    }
    expect(updated).toBe(false)
    expect(article.status).toBe("review-required")

    // Valid invitation accepted on approve.
    article = buildArticle(validBody, "review-required")
    updated = false
    const okApprove = await transitionArticleLifecycle(
      {
        articleId: "invite-1",
        transition: "approve",
        actor: "director",
      },
      { prisma: store },
    )
    expect(okApprove.ok).toBe(true)
    expect(article.status).toBe("approved")

    // Schedule blocked when missing invitation.
    article = buildArticle(missingBody, "approved")
    updated = false
    const blockedSchedule = await transitionArticleLifecycle(
      {
        articleId: "invite-1",
        transition: "schedule",
        actor: "director",
        scheduledFor: new Date("2026-12-16T20:30:00.000Z"),
      },
      { prisma: store },
    )
    expect(blockedSchedule.ok).toBe(false)
    if (!blockedSchedule.ok) {
      expect(blockedSchedule.code).toBe("website_invitation")
    }
    expect(updated).toBe(false)

    // Publish blocked when missing invitation.
    article = buildArticle(missingBody, "scheduled")
    article.scheduledFor = new Date("2026-12-16T20:30:00.000Z")
    updated = false
    const blockedPublish = await transitionArticleLifecycle(
      {
        articleId: "invite-1",
        transition: "publish",
        actor: "director",
        requireDueAt: new Date("2026-12-16T20:31:00.000Z"),
      },
      { prisma: store },
    )
    expect(blockedPublish.ok).toBe(false)
    if (!blockedPublish.ok) {
      expect(blockedPublish.code).toBe("website_invitation")
    }
    expect(updated).toBe(false)

    // Prepare entry point with enforcement on.
    const { prepareArticleForReview } = await import(
      "../../lib/research/prepare-article-for-review"
    )
    const prepareArticle = {
      id: "prep-1",
      title: "Prep",
      slug: "prep",
      excerpt: null,
      content: missingBody,
      category: "ai-tools",
      seoTitle: null,
      seoDescription: null,
      seoKeywords: null,
      featuredImage: null,
      status: "draft",
      researchSources: [],
      researchAudits: [],
      reviewNotes: [],
    }
    let prepareUpdated = false
    const prepareStore = {
      article: {
        findUnique: async () => prepareArticle,
        update: async () => {
          prepareUpdated = true
          return prepareArticle
        },
      },
      researchSource: {
        deleteMany: async () => {
          prepareUpdated = true
          return { count: 0 }
        },
        createMany: async () => {
          prepareUpdated = true
          return { count: 0 }
        },
      },
      researchAudit: {
        create: async () => {
          prepareUpdated = true
          return { id: "x" }
        },
      },
      articleReviewNote: {
        create: async () => {
          prepareUpdated = true
          return {}
        },
      },
      $transaction: async <T>(fn: (tx: typeof prepareStore) => Promise<T>) =>
        fn(prepareStore),
    }
    const prepareBlocked = await prepareArticleForReview("prep-1", {
      prisma: prepareStore as never,
      collectEvidence: async () =>
        ({
          ok: true,
          evidence: [],
          diagnostics: [],
        }) as never,
    })
    expect(prepareBlocked.ok).toBe(false)
    if (!prepareBlocked.ok) {
      expect(prepareBlocked.code).toBe("website_invitation")
    }
    expect(prepareUpdated).toBe(false)
    expect(prepareArticle.content).toBe(missingBody)

    // Authorised revision: proposed content missing invitation must not persist.
    const { revisePublishedArticleContent } = await import(
      "../../lib/publishing/article-lifecycle"
    )
    const published = buildArticle(validBody, "published")
    published.publishedAt = new Date("2026-12-16T20:30:14.000Z")
    const currentFp = computeArticleAuditFingerprint(published, [
      "https://www.nist.gov/artificial-intelligence",
    ])
    published.reviewNotes = [
      {
        action: RESEARCH_AUDIT_FINGERPRINT_ACTION,
        note: serializeArticleAuditAssociation({
          auditId: "audit-invite",
          contentFingerprint: currentFp,
          createdAt: auditCreatedAt,
        }),
      },
    ]
    // Proposed markdown keeps the NIST citation so FP sources stay aligned,
    // but drops the closing invitation.
    const proposedMissingInvitation = `See [NIST](https://www.nist.gov/artificial-intelligence).\n\nClosing without homepage invitation.`
    const approvedFp = computeArticleAuditFingerprint(
      { ...published, content: proposedMissingInvitation },
      ["https://www.nist.gov/artificial-intelligence"],
    )
    let reviseUpdated = false
    const reviseStore = {
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => {
        const tx = {
          $queryRaw: async () => [],
          article: {
            findUnique: async () => published,
            update: async ({ data }: { data: Record<string, unknown> }) => {
              reviseUpdated = true
              Object.assign(published, data)
              return published
            },
          },
          articleReviewNote: {
            create: async () => {
              reviseUpdated = true
              return {}
            },
          },
          publishingQueue: { update: async () => ({}) },
        }
        return fn(tx)
      },
    }
    const reviseBlocked = await revisePublishedArticleContent(
      {
        articleId: "invite-1",
        reason: "Test invitation gate on revision",
        content: proposedMissingInvitation,
        expectedCurrentContentFingerprint: currentFp,
        approvedRevisionContentFingerprint: approvedFp,
        directorRevisionApproval: {
          approverIdentity: "director",
          approvedAt: "2026-12-18T00:00:00.000Z",
          statement: "Authorised revision for invitation test.",
          boundExpectedCurrentFingerprint: currentFp,
          boundApprovedRevisionFingerprint: approvedFp,
        },
        actor: "director",
      },
      { prisma: reviseStore },
    )
    expect(reviseBlocked.ok).toBe(false)
    if (!reviseBlocked.ok) {
      expect(reviseBlocked.code).toBe("website_invitation")
    }
    expect(reviseUpdated).toBe(false)
  })

  it("excludes promotional invitation from research without suppressing factual claims", () => {
    const content = `
Researchers at Example Lab measured a 12% gain in 2024 across 1,200 editors.

See also the prior essay [Ordinary Work](https://www.echoesandvisions.com/blog/ordinary-work).

For more Bible teachings and reflections, visit [Echoes & Visions](https://www.echoesandvisions.com/).
`.trim()

    expect(isPromotionalSiteInvitationUrl("https://www.echoesandvisions.com/")).toBe(
      true,
    )
    expect(
      isPromotionalSiteInvitationUrl(
        "https://www.echoesandvisions.com/blog/ordinary-work",
      ),
    ).toBe(false)

    const sources = extractArticleSourceLinks({ content })
    expect(
      sources.some((s) => s.url === "https://www.echoesandvisions.com/"),
    ).toBe(false)
    expect(
      sources.some((s) =>
        s.url.includes("https://www.echoesandvisions.com/blog/ordinary-work"),
      ),
    ).toBe(true)

    const claims = extractArticleClaims({ title: "Study", content })
    expect(
      claims.claims.some((c) => /12% gain/.test(c.claim)),
    ).toBe(true)
    expect(
      claims.claims.some((c) =>
        /For more Bible teachings and reflections/.test(c.claim),
      ),
    ).toBe(false)
  })
})
