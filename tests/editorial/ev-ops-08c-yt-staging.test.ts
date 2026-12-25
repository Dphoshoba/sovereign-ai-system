/**
 * EV-OPS-08C-YT — Preview-only YouTube staging milestone.
 * Mocked provider only. No live upload, deploy, upgrade, or spend.
 */
import { describe, expect, it } from "vitest"
import {
  InMemoryMediaStagingStore,
  assertStagingCapacity,
  buildPrivateR2OptionProposal,
  cloudMediaObjectKey,
  createMockYoutubeProvider,
  createSyntheticLargeMediaFixture,
  dispatchPreviewYoutubeKind,
  isCloudRelativeObjectKey,
  materialiseOverFreeCapFixture,
  probeSupabaseStorageFileSizeLimit,
  runPreviewYoutubeStagingDispatch,
  STORAGE_ROUTE_R2_PENDING_APPROVAL,
  STORAGE_ROUTE_SUPABASE_PRIVATE,
  SUPABASE_FREE_MAX_FILE_BYTES,
  SYNTHETIC_OVER_FREE_CAP_BYTES,
  VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
  YOUTUBE_LONG_TARGET_BYTES,
} from "../../lib/youtube/cloud-staging"

describe("EV-OPS-08C-YT storage limit probe (READ ONLY)", () => {
  it("without live limit, treats Free 50MB ceiling as effective and chooses R2 pending approval", async () => {
    const result = await probeSupabaseStorageFileSizeLimit({
      env: {},
    })
    expect(result.evidence.liveProbeExecuted).toBe(false)
    expect(result.evidence.historicalEntityTooLargeOnLong).toBe(true)
    expect(result.effectiveLimitBytes).toBe(SUPABASE_FREE_MAX_FILE_BYTES)
    expect(result.longMasterSupported).toBe(false)
    expect(result.chosenRoute).toBe(STORAGE_ROUTE_R2_PENDING_APPROVAL)
    expect(result.approvalsRemainInSupabase).toBe(true)
  })

  it("when live Pro-class limit is READ, chooses private Supabase video-masters", async () => {
    const result = await probeSupabaseStorageFileSizeLimit({
      liveGlobalFileSizeLimitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
    })
    expect(result.evidence.liveProbeExecuted).toBe(true)
    expect(result.longMasterSupported).toBe(true)
    expect(result.chosenRoute).toBe(STORAGE_ROUTE_SUPABASE_PRIVATE)
    expect(result.approvalsRemainInSupabase).toBe(true)
  })

  it("capacity math: 122MB Long fails at 50MB and passes at 256MB design limit", () => {
    expect(
      assertStagingCapacity({
        plannedBytes: YOUTUBE_LONG_TARGET_BYTES,
        limitBytes: SUPABASE_FREE_MAX_FILE_BYTES,
      }).ok,
    ).toBe(false)
    expect(
      assertStagingCapacity({
        plannedBytes: YOUTUBE_LONG_TARGET_BYTES,
        limitBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
      }).ok,
    ).toBe(true)
  })

  it("R2 option proposal creates no resources and records zero spend", () => {
    const proposal = buildPrivateR2OptionProposal()
    expect(proposal.status).toBe("proposal_only_pending_director_approval")
    expect(proposal.resourcesCreated).toBe(false)
    expect(proposal.spendIncurredAud).toBe(0)
    expect(proposal.bucketDesign.controlPlane).toBe("supabase")
    expect(proposal.costEstimateAud.freeTierufficientForSingleLongStaging).toBe(
      true,
    )
    expect(proposal.setupStepsRequiringApproval.length).toBeGreaterThan(3)
  })
})

describe("EV-OPS-08C-YT synthetic media >50MB", () => {
  it("descriptor for Long targets historical ~122MB without always allocating", () => {
    const fixture = createSyntheticLargeMediaFixture({ kind: "long-form" })
    expect(fixture.byteLength).toBe(YOUTUBE_LONG_TARGET_BYTES)
    expect(fixture.byteLength).toBeGreaterThan(SUPABASE_FREE_MAX_FILE_BYTES)
    expect(fixture.sha256).toHaveLength(64)
  })

  it("stages materialised >50MB Long into raised in-memory store; 50MB-capped store rejects", async () => {
    const over = materialiseOverFreeCapFixture("long-form")
    expect(over.byteLength).toBe(SYNTHETIC_OVER_FREE_CAP_BYTES)
    expect(over.byteLength).toBeGreaterThan(SUPABASE_FREE_MAX_FILE_BYTES)

    const capped = new InMemoryMediaStagingStore({
      maxBytes: SUPABASE_FREE_MAX_FILE_BYTES,
    })
    const rejected = await capped.stage({
      articleId: "art-yt-1",
      kind: "long-form",
      objectKey: cloudMediaObjectKey("art-yt-1", "long"),
      bytes: over.bytes,
      expectedSha256: over.sha256,
    })
    expect(rejected.ok).toBe(false)
    if (!rejected.ok) expect(rejected.code).toBe("oversized")

    const raised = new InMemoryMediaStagingStore({
      maxBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
    })
    const staged = await raised.stage({
      articleId: "art-yt-1",
      kind: "long-form",
      objectKey: cloudMediaObjectKey("art-yt-1", "long"),
      bytes: over.bytes,
      expectedSha256: over.sha256,
      contentType: "video/mp4",
    })
    expect(staged.ok).toBe(true)
    if (staged.ok) {
      expect(staged.object.byteLength).toBe(SYNTHETIC_OVER_FREE_CAP_BYTES)
      expect(isCloudRelativeObjectKey(staged.object.objectKey)).toBe(true)
    }
  })

  it("stages Shorts independently above Free cap", async () => {
    const over = materialiseOverFreeCapFixture("shorts")
    const store = new InMemoryMediaStagingStore({
      maxBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
    })
    const staged = await store.stage({
      articleId: "art-yt-1",
      kind: "shorts",
      objectKey: cloudMediaObjectKey("art-yt-1", "shorts"),
      bytes: over.bytes,
      expectedSha256: over.sha256,
    })
    expect(staged.ok).toBe(true)
  })
})

describe("EV-OPS-08C-YT cloud dispatch (mocked YouTube)", () => {
  async function stagePair(articleId: string) {
    const store = new InMemoryMediaStagingStore({
      maxBytes: VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
    })
    const long = materialiseOverFreeCapFixture("long-form")
    const shorts = materialiseOverFreeCapFixture("shorts")
    await store.stage({
      articleId,
      kind: "long-form",
      objectKey: cloudMediaObjectKey(articleId, "long"),
      bytes: long.bytes,
      expectedSha256: long.sha256,
    })
    await store.stage({
      articleId,
      kind: "shorts",
      objectKey: cloudMediaObjectKey(articleId, "shorts"),
      bytes: shorts.bytes,
      expectedSha256: shorts.sha256,
    })
    return {
      store,
      longSha: long.sha256,
      shortsSha: shorts.sha256,
    }
  }

  it("runs without laptop paths; Long and Shorts independently schedule when on-time", async () => {
    const articleId = "art-yt-dispatch-1"
    const { store, longSha, shortsSha } = await stagePair(articleId)
    const scheduledFor = "2026-12-20T20:30:00.000Z"
    const now = new Date("2026-12-19T10:00:00.000Z")

    const result = await runPreviewYoutubeStagingDispatch({
      articleId,
      staging: store,
      provider: createMockYoutubeProvider({ videoIdPrefix: "prev" }),
      scheduledFor,
      now,
      preferPrivatePublishAt: true,
      expectedLongSha256: longSha,
      expectedShortsSha256: shortsSha,
    })

    expect(result.providerLive).toBe(false)
    expect(result.laptopIndependent).toBe(true)
    expect(result.long?.cloudRelative).toBe(true)
    expect(result.shorts?.cloudRelative).toBe(true)
    expect(result.long?.laptopPathRejected).toBe(false)
    expect(result.shorts?.laptopPathRejected).toBe(false)

    expect(result.long?.schedule.status).toBe("scheduled")
    expect(result.long?.schedule.approvedPublishAt).toBe(scheduledFor)
    expect(result.long?.publication.status).toBe("scheduled_pending_public")
    expect(result.long?.publication.videoId).toBeTruthy()
    expect(result.long?.directorAlert).toBeNull()

    expect(result.shorts?.schedule.status).toBe("scheduled")
    expect(result.shorts?.schedule.approvedPublishAt).toBe(scheduledFor)
    expect(result.shorts?.publication.videoId).not.toBe(
      result.long?.publication.videoId,
    )
  })

  it("refuses Windows / absolute laptop object keys", async () => {
    const store = new InMemoryMediaStagingStore()
    const refused = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId: "art-yt-path",
      objectKey: "C:\\\\Users\\\\David\\\\video.mp4",
      staging: store,
      provider: createMockYoutubeProvider(),
      post: {},
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
    })
    expect(refused.laptopPathRejected).toBe(true)
    expect(refused.providerCalled).toBe(false)
    expect(refused.schedule.status).toBe("not_scheduled")
  })

  it("retry does not duplicate when video id already present", async () => {
    const articleId = "art-yt-dup"
    const { store, longSha } = await stagePair(articleId)
    const first = await runPreviewYoutubeStagingDispatch({
      articleId,
      staging: store,
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      preferPrivatePublishAt: true,
      dispatchShorts: false,
      expectedLongSha256: longSha,
    })
    const videoId = first.long?.publication.videoId
    expect(videoId).toBeTruthy()

    const retry = await runPreviewYoutubeStagingDispatch({
      articleId,
      staging: store,
      post: { youtubeVideoId: videoId },
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T11:00:00.000Z"),
      preferPrivatePublishAt: true,
      dispatchShorts: false,
      expectedLongSha256: longSha,
    })
    expect(retry.long?.duplicateSkipped).toBe(true)
    expect(retry.long?.publication.status).toBe("blocked_duplicate")
    expect(retry.long?.providerCalled).toBe(false)
    expect(retry.long?.schedule.status).toBe("not_scheduled")
  })

  it("late job keeps video private, does not mark scheduled, raises Director alert", async () => {
    const articleId = "art-yt-late"
    const { store, longSha } = await stagePair(articleId)
    const scheduledFor = "2026-12-17T20:30:00.000Z"
    const now = new Date("2026-12-18T08:00:00.000Z")

    const result = await runPreviewYoutubeStagingDispatch({
      articleId,
      staging: store,
      scheduledFor,
      now,
      preferPrivatePublishAt: true,
      dispatchShorts: false,
      expectedLongSha256: longSha,
    })

    expect(result.long?.publication.status).toBe("private_only")
    expect(result.long?.schedule.status).toBe("not_scheduled")
    expect(result.long?.schedule.approvedPublishAt).toBeNull()
    expect(result.long?.directorAlert?.code).toBe("late_job_kept_private")
    expect(result.long?.publication.videoId).toBeTruthy()
  })

  it("schedule record stays separate from confirmed publication", async () => {
    const articleId = "art-yt-sep"
    const { store, longSha } = await stagePair(articleId)
    const result = await runPreviewYoutubeStagingDispatch({
      articleId,
      staging: store,
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      preferPrivatePublishAt: true,
      dispatchShorts: false,
      expectedLongSha256: longSha,
    })
    expect(result.long?.schedule.status).toBe("scheduled")
    expect(result.long?.publication.status).toBe("scheduled_pending_public")
    expect(result.long?.publication.status).not.toBe("confirmed_public")
  })

  it("ambiguous prior submit blocks blind retry (no second provider insert)", async () => {
    const articleId = "art-yt-amb"
    const { store, longSha } = await stagePair(articleId)
    const result = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId,
      staging: store,
      provider: createMockYoutubeProvider(),
      post: {},
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      expectedSha256: longSha,
      priorAttempt: {
        submittedToProvider: true,
        interrupted: true,
        timedOut: true,
        providerVideoId: null,
        jobId: "job-amb-1",
      },
    })
    expect(result.providerCalled).toBe(false)
    expect(result.duplicateSkipped).toBe(false)
    expect(result.schedule.status).toBe("not_scheduled")
  })
})
