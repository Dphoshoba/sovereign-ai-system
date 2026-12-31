/**
 * EV-OPS-08G unattended implementation.
 * Mocked R2, unarmed executor, eight destinations, Report A/B.
 * No live uploads, credentials, migrations, or frozen-article mutation.
 */
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { articleContentIsReaderFacing } from "../../lib/publishing/bound-fingerprint-integrity"
import { classifyUnattendedSchedule } from "../../lib/publishing/unattended-schedule"
import {
  planPartialDestinationRecovery,
  successfulPublicationMustNotRepeat,
} from "../../lib/publishing/partial-destination-recovery"
import {
  evaluateReportAGate,
  evaluateReportBGate,
} from "../../lib/publishing/report-ab-gate"
import { assessWebsiteInvitation } from "../../lib/editorial/website-invitation"
import { sha256Bytes } from "../../lib/youtube/cloud-staging/sha256"
import {
  MockR2MediaStagingStore,
  isPreviewR2StagingArmed,
  refuseLiveR2Provision,
} from "../../lib/youtube/cloud-staging/mock-r2-staging"
import {
  isYoutubeExecutorArmed,
  reconcileAdelaideApprovedInstant,
  runUnarmedYoutubeExecutor,
} from "../../lib/youtube/cloud-executor"
import {
  YOUTUBE_UPLOAD_LONG_JOB,
  YOUTUBE_UPLOAD_SHORTS_JOB,
} from "../../lib/youtube/cloud-jobs"
import type { YoutubeWorkerJob, YoutubeWorkerStore } from "../../lib/youtube/worker/media-worker"

const repoRoot = path.resolve(__dirname, "../..")
const scheduledFor = "2026-12-16T20:30:00.000Z"
const articleId = "synthetic-08g-article"
const packageFingerprint = "a".repeat(64)
const readerBody =
  "A polished reader-facing reflection.\n\nFor more Bible teachings and reflections, visit https://www.echoesandvisions.com/."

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

function createJobStore(seed: YoutubeWorkerJob[]): YoutubeWorkerStore {
  const jobs = seed.map((job) => ({ ...job, payload: job.payload ? { ...job.payload } : job.payload }))
  return {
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
      packageFingerprint,
      authorised: true,
    },
    ...overrides,
  }
}

describe("EV-OPS-08G M2 mocked private R2 staging", () => {
  it("keeps live R2 unarmed and stages only approved private objects", async () => {
    expect(isPreviewR2StagingArmed({})).toBe(false)
    expect(refuseLiveR2Provision({}).provisioned).toBe(false)

    const store = new MockR2MediaStagingStore()
    const bytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])
    const sha = sha256Bytes(bytes)
    const staged = await store.stage({
      articleId,
      kind: "long-form",
      objectKey: `youtube-masters/${articleId}/long.bin`,
      bytes,
      expectedSha256: sha,
      contentType: "video/mp4",
    })
    expect(staged.ok).toBe(true)
    expect(store.publicAcl).toBe(false)
    expect(store.publicUrlFor()).toBeNull()
    const grant = store.createPrivateAccessGrant({
      objectKey: `youtube-masters/${articleId}/long.bin`,
    })
    expect(grant.ok && grant.publicUrl).toBeNull()
    expect(grant.ok && grant.visibility).toBe("private")
  })

  it("rejects missing approval, laptop paths, hash mismatch, and overwrite conflicts", async () => {
    const store = new MockR2MediaStagingStore()
    const bytes = new Uint8Array([9, 8, 7, 6])
    const sha = sha256Bytes(bytes)
    expect(
      (
        await store.stage({
          articleId,
          kind: "shorts",
          objectKey: `youtube-masters/${articleId}/shorts.bin`,
          bytes,
        })
      ).ok,
    ).toBe(false)
    expect(
      (
        await store.stage({
          articleId,
          kind: "shorts",
          objectKey: "/home/ubuntu/shorts.mp4",
          bytes,
          expectedSha256: sha,
        })
      ).ok,
    ).toBe(false)
    expect(
      (
        await store.stage({
          articleId,
          kind: "shorts",
          objectKey: `youtube-masters/${articleId}/shorts.bin`,
          bytes,
          expectedSha256: "b".repeat(64),
        })
      ).ok,
    ).toBe(false)
    await store.stage({
      articleId,
      kind: "shorts",
      objectKey: `youtube-masters/${articleId}/shorts.bin`,
      bytes,
      expectedSha256: sha,
    })
    const conflict = await store.stage({
      articleId,
      kind: "shorts",
      objectKey: `youtube-masters/${articleId}/shorts.bin`,
      bytes: new Uint8Array([1, 1, 1, 1]),
      expectedSha256: sha256Bytes(new Uint8Array([1, 1, 1, 1])),
    })
    expect(conflict.ok).toBe(false)
  })

  it("handles multipart large-file staging, interruption resume, retention, cleanup, and reconciliation", async () => {
    const store = new MockR2MediaStagingStore()
    const bytes = new Uint8Array([10, 11, 12, 13, 14, 15])
    const sha = sha256Bytes(bytes)
    const objectKey = `youtube-masters/${articleId}/long.bin`
    const begun = store.beginMultipart({
      articleId,
      kind: "long-form",
      objectKey,
      approvedSha256: sha,
      totalBytes: bytes.byteLength,
      chunkSizeBytes: 3,
      contentType: "video/mp4",
    })
    expect(begun.ok).toBe(true)
    if (!begun.ok) return
    expect(store.appendMultipartChunk({ uploadId: begun.session.uploadId, offset: 0, bytes: bytes.slice(0, 3) }).ok).toBe(true)
    expect(store.interruptMultipart(begun.session.uploadId)).toBe(true)
    const resumed = store.resumeMultipart(begun.session.uploadId)
    expect(resumed.ok && resumed.confirmedOffset).toBe(3)
    expect(store.appendMultipartChunk({ uploadId: begun.session.uploadId, offset: 3, bytes: bytes.slice(3) }).ok).toBe(true)
    const completed = await store.completeMultipart(begun.session.uploadId)
    expect(completed.ok).toBe(true)
    expect((await store.verify(objectKey, sha)).ok).toBe(true)

    const retain = store.cleanup({ objectKeys: [objectKey] })
    expect(retain.deleted).toEqual([])
    expect(retain.refused[0]?.reason).toBe("retain_until_report_b")

    const ambiguous = store.cleanup({
      objectKeys: [objectKey],
      ambiguousObjectKeys: [objectKey],
      authorisedAfterReportB: true,
    })
    expect(ambiguous.refused[0]?.reason).toBe("ambiguous_outcome_retain")

    expect(store.markReportBComplete(objectKey)).toBe(true)
    const cleaned = store.cleanup({
      objectKeys: [objectKey],
      authorisedAfterReportB: true,
    })
    expect(cleaned.deleted).toEqual([objectKey])

    await store.stage({
      articleId,
      kind: "long-form",
      objectKey,
      bytes,
      expectedSha256: sha,
    })
    store.corruptForTest(objectKey)
    const reconciled = await store.reconcile([{ objectKey, sha256: sha }])
    expect(reconciled.hashMismatches).toEqual([objectKey])
  })
})

describe("EV-OPS-08G M3 unarmed executor", () => {
  it("keeps the live workflow disabled and refuses live arming", async () => {
    const workflow = readFileSync(
      path.join(repoRoot, ".github/workflows/ev-ops-youtube-executor.yml"),
      "utf8",
    )
    expect(workflow).toContain("if: false")
    expect(workflow).not.toMatch(/schedule:/)
    expect(isYoutubeExecutorArmed({})).toBe(false)

    const store = new MockR2MediaStagingStore()
    const result = await runUnarmedYoutubeExecutor({
      items: [],
      now: new Date(scheduledFor),
      workerId: "executor-a",
      jobStore: createJobStore([]),
      staging: store,
      requestLiveUpload: true,
      env: {},
    })
    expect(result.armed).toBe(false)
    expect(result.liveUpload).toBe(false)
    expect(result.refusedLive).toBe(true)
    expect(result.incidents[0]?.code).toBe("live_executor_unarmed")
  })

  it("discovers due work, claims once, verifies media, and keeps mocked receipts simulated", async () => {
    const store = new MockR2MediaStagingStore()
    const longBytes = new Uint8Array([21, 22, 23, 24])
    const shortsBytes = new Uint8Array([31, 32, 33])
    const longSha = sha256Bytes(longBytes)
    const shortsSha = sha256Bytes(shortsBytes)
    await store.stage({
      articleId,
      kind: "long-form",
      objectKey: `youtube-masters/${articleId}/long.bin`,
      bytes: longBytes,
      expectedSha256: longSha,
    })
    await store.stage({
      articleId,
      kind: "shorts",
      objectKey: `youtube-masters/${articleId}/shorts.bin`,
      bytes: shortsBytes,
      expectedSha256: shortsSha,
    })

    expect(
      classifyUnattendedSchedule({
        now: new Date("2026-12-16T20:29:59.000Z"),
        scheduledFor,
      }),
    ).toMatchObject({ mayExecute: false })
    expect(
      reconcileAdelaideApprovedInstant({
        adelaideWallClock: "2026-12-17T07:00",
        approvedUtc: scheduledFor,
      }).ok,
    ).toBe(true)
    expect(
      reconcileAdelaideApprovedInstant({
        adelaideWallClock: "2026-06-17T07:00",
        approvedUtc: "2026-06-16T21:30:00.000Z",
      }).ok,
    ).toBe(true)

    const jobStore = createJobStore([
      authorisedUploadJob({ id: "job-long-08g", type: YOUTUBE_UPLOAD_LONG_JOB }),
      authorisedUploadJob({ id: "job-shorts-08g", type: YOUTUBE_UPLOAD_SHORTS_JOB }),
    ])
    const first = await runUnarmedYoutubeExecutor({
      items: [
        {
          jobId: "job-long-08g",
          kind: YOUTUBE_UPLOAD_LONG_JOB,
          articleId,
          packageFingerprint,
          scheduledFor,
          objectKey: `youtube-masters/${articleId}/long.bin`,
          approvedSha256: longSha,
        },
        {
          jobId: "job-shorts-08g",
          kind: YOUTUBE_UPLOAD_SHORTS_JOB,
          articleId,
          packageFingerprint,
          scheduledFor,
          objectKey: `youtube-masters/${articleId}/shorts.bin`,
          approvedSha256: shortsSha,
        },
      ],
      now: new Date(scheduledFor),
      workerId: "executor-a",
      jobStore,
      staging: store,
      adelaideWallClockByJobId: {
        "job-long-08g": "2026-12-17T07:00",
        "job-shorts-08g": "2026-12-17T07:00",
      },
      mockProviderVideoIdByJobId: {
        "job-long-08g": "sim-long-1",
        "job-shorts-08g": "sim-shorts-1",
      },
    })
    expect(first.due).toHaveLength(2)
    expect(first.results.every((row) => row.simulated && row.liveSuccess === false)).toBe(true)
    expect(first.results.map((row) => row.receiptId)).toEqual(["sim-long-1", "sim-shorts-1"])

    const duplicate = await runUnarmedYoutubeExecutor({
      items: [
        {
          jobId: "job-long-08g",
          kind: YOUTUBE_UPLOAD_LONG_JOB,
          articleId,
          packageFingerprint,
          scheduledFor,
          objectKey: `youtube-masters/${articleId}/long.bin`,
          approvedSha256: longSha,
          existingVideoId: "sim-long-1",
        },
      ],
      now: new Date(scheduledFor),
      workerId: "executor-b",
      jobStore,
      staging: store,
    })
    expect(duplicate.results[0]?.outcome).toBe("BLOCKED")
  })

  it("recovers an interrupted upload from a receipt and marks a missing receipt UNKNOWN", async () => {
    const store = new MockR2MediaStagingStore()
    const bytes = new Uint8Array([41, 42, 43, 44])
    const sha = sha256Bytes(bytes)
    await store.stage({
      articleId,
      kind: "long-form",
      objectKey: `youtube-masters/${articleId}/long.bin`,
      bytes,
      expectedSha256: sha,
    })
    const recovered = await runUnarmedYoutubeExecutor({
      items: [
        {
          jobId: "job-long-recover",
          kind: YOUTUBE_UPLOAD_LONG_JOB,
          articleId,
          packageFingerprint,
          scheduledFor,
          objectKey: `youtube-masters/${articleId}/long.bin`,
          approvedSha256: sha,
        },
      ],
      now: new Date(scheduledFor),
      workerId: "executor-recover",
      jobStore: createJobStore([
        authorisedUploadJob({ id: "job-long-recover", type: YOUTUBE_UPLOAD_LONG_JOB }),
      ]),
      staging: store,
      interruptedJobIds: ["job-long-recover"],
      mockProviderVideoIdByJobId: { "job-long-recover": "sim-recovered" },
    })
    expect(recovered.results[0]?.receiptId).toBe("sim-recovered")
    expect(recovered.results[0]?.liveSuccess).toBe(false)

    const missing = await runUnarmedYoutubeExecutor({
      items: [
        {
          jobId: "job-long-missing",
          kind: YOUTUBE_UPLOAD_LONG_JOB,
          articleId,
          packageFingerprint,
          scheduledFor,
          objectKey: `youtube-masters/${articleId}/long.bin`,
          approvedSha256: sha,
        },
      ],
      now: new Date(scheduledFor),
      workerId: "executor-missing",
      jobStore: createJobStore([
        authorisedUploadJob({ id: "job-long-missing", type: YOUTUBE_UPLOAD_LONG_JOB }),
      ]),
      staging: store,
    })
    expect(missing.results[0]?.outcome).toBe("UNKNOWN")
  })
})

describe("EV-OPS-08G M4 and M5 destinations and reports", () => {
  it("preserves invitation enforcement and reader-facing Article.content", () => {
    expect(assessWebsiteInvitation(readerBody)).toBeNull()
    expect(articleContentIsReaderFacing(readerBody)).toBe(true)
    expect(articleContentIsReaderFacing("I1 fingerprint notes\n" + readerBody)).toBe(false)
    expect(assessWebsiteInvitation("No invitation here.")?.code).toBe("missing_website_invitation")
  })

  it("recovers partial failures without repeating successful publications", () => {
    const plan = planPartialDestinationRecovery([
      { destination: "website", outcome: "SUCCESS", providerReceiptId: "web-1" },
      { destination: "x", outcome: "SUCCESS", providerReceiptId: "x-1" },
      { destination: "newsletter", outcome: "UNKNOWN" },
      { destination: "linkedin", outcome: "failed" },
      { destination: "threads", outcome: "SUCCESS", providerReceiptId: "th-1" },
      { destination: "facebook", outcome: "expired_credentials" },
      { destination: "youtube-long", outcome: "UNKNOWN", simulated: true },
      { destination: "youtube-shorts", outcome: "ambiguous" },
    ])
    expect(plan.preserve).toEqual(["website", "x", "threads"])
    expect(plan.retryEligible).toEqual(["linkedin", "facebook"])
    expect(plan.doNotRetryUnknown).toEqual(["newsletter", "youtube-long"])
    expect(plan.reconcileOnly).toEqual(["youtube-shorts"])
    expect(successfulPublicationMustNotRepeat(plan, "website")).toBe(true)
    expect(successfulPublicationMustNotRepeat(plan, "linkedin")).toBe(false)
  })

  it("holds Report A without L2 or invitation and refuses simulated Report B live PASS", () => {
    const destinations = [
      "website",
      "x",
      "newsletter",
      "linkedin",
      "threads",
      "facebook",
      "youtube-long",
      "youtube-shorts",
    ]
    const eligibility = Object.fromEntries(destinations.map((name) => [name, true]))
    const fixture = {
      articleId,
      title: "Synthetic 08G",
      slug: "synthetic-08g",
      scheduledForUtc: scheduledFor,
      adelaideWallClock: "2026-12-17T07:00",
      contentFingerprint: "b".repeat(64),
      packageFingerprint: "c".repeat(64),
      destinations,
      applicationPinCommit: "6437fc9245182bf3d4db1cf4934f7a41a8237d0a",
      applicationDeploymentId: "dpl_7xiqSpRnBV6QYVhwc1t6gmruKWJj",
      stagingVerify: { longForm: true, shorts: true, thumbnail: true },
    }
    expect(
      evaluateReportAGate({
        fixture,
        articleContent: readerBody,
        l2Documented: true,
        destinationEligibility: eligibility,
      }).decision,
    ).toBe("PASS")
    expect(
      evaluateReportAGate({
        fixture,
        articleContent: "No invitation.",
        l2Documented: false,
        destinationEligibility: eligibility,
      }).decision,
    ).toBe("HOLD")

    const simulated = evaluateReportBGate(
      destinations.map((destination) => ({
        destination,
        outcome: "SUCCESS",
        providerReceiptId: `sim-${destination}`,
        simulated: true,
      })),
    )
    expect(simulated.livePass).toBe(false)
    expect(simulated.decision).not.toBe("PASS")

    const historicalYoutube = evaluateReportBGate([
      { destination: "website", outcome: "SUCCESS", providerReceiptId: "web-live", simulated: false },
      { destination: "youtube-long", outcome: "UNKNOWN" },
      { destination: "youtube-shorts", outcome: "UNKNOWN" },
    ])
    expect(historicalYoutube.classified.find((row) => row.destination === "youtube-long")?.class).toBe(
      "UNKNOWN",
    )
    expect(historicalYoutube.livePass).toBe(false)
  })
})
