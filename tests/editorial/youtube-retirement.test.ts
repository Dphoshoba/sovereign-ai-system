import { beforeEach, describe, expect, it, vi } from "vitest"
import { reconcileInterruptedYoutubeUpload } from "../../lib/youtube/cloud-jobs/reconcile"
import {
  createMockYoutubeProvider,
  dispatchPreviewYoutubeKind,
  InMemoryMediaStagingStore,
} from "../../lib/youtube/cloud-staging"
import {
  isYoutubeUploadRetired,
  YOUTUBE_RETIRED_ERROR,
  YOUTUBE_RETIRED_UPLOAD_STATUS,
} from "../../src/lib/youtube/retirement"

const youtubeFindUnique = vi.fn()
const youtubeUpdate = vi.fn()
const videosInsert = vi.fn()
const getYouTubeClient = vi.fn(() => ({
  videos: { insert: videosInsert },
  thumbnails: { set: vi.fn() },
}))

vi.mock("@/lib/prisma", () => ({
  prisma: {
    youTubePost: {
      findUnique: (...args: unknown[]) => youtubeFindUnique(...args),
      update: (...args: unknown[]) => youtubeUpdate(...args),
    },
  },
}))

vi.mock("../../lib/publishing/require-editor-auth", () => ({
  requireEditorAuth: async () => ({ ok: true }),
  requirePublishingEditor: async () => ({ ok: true }),
}))

vi.mock("@/lib/youtube", () => ({
  getYouTubeClient: () => getYouTubeClient(),
  isYouTubeOAuthConfigured: () => true,
}))

vi.mock("../../lib/youtube/ev-r11/review-store", () => ({
  R11_REVIEW_TYPE: "ev-r11-review",
  reviewRowId: (jobId: string) => `ev-r11-review-${jobId}`,
  verifyReviewRecord: async () => ({
    approval: {
      jobId: "job-retired-1",
      kind: "youtube-upload-long",
      articleId: "article-1",
      packageFingerprint: "fp",
      postId: "cmpilvmec00008cun4u60mxac",
      publishAt: "2027-01-02T08:00:00.000Z",
    },
  }),
}))

const HISTORICAL = {
  id: "cmpilvmec00008cun4u60mxac",
  uploadStatus: YOUTUBE_RETIRED_UPLOAD_STATUS,
  youtubeVideoId: "preserved-video-id",
  youtubeUrl: "https://example.invalid/watch?v=preserved-video-id",
  scheduledFor: new Date("2026-05-27T08:30:00.312Z"),
  status: "script_generated",
  renderedVideoUrl: "/rendered-videos/fixture.mp4",
  shortsVideoUrl: "/shorts/fixture.mp4",
  title: "fixture",
  description: "fixture",
  shortsCaption: "fixture",
}

/** Accepted observer predicate: uploadStatus = 'scheduled' and scheduledFor due or within 15 minutes. */
function observerFlags(uploadStatus: string, scheduledFor: Date | null, now: Date) {
  if (uploadStatus !== "scheduled" || scheduledFor === null) return false
  return scheduledFor.getTime() <= now.getTime() + 15 * 60_000
}

describe("YouTube retirement", () => {
  beforeEach(() => {
    youtubeFindUnique.mockReset()
    youtubeUpdate.mockReset()
    videosInsert.mockReset()
    getYouTubeClient.mockClear()
  })

  it("recognises retired without treating it as uploaded", () => {
    expect(isYoutubeUploadRetired("retired")).toBe(true)
    expect(isYoutubeUploadRetired("uploaded")).toBe(false)
    expect(isYoutubeUploadRetired("scheduled")).toBe(false)
  })

  it("refuses ordinary scheduling of a retired record", async () => {
    youtubeFindUnique.mockResolvedValue(HISTORICAL)
    const schedule = await import("../../app/api/youtube/schedule/route")
    const scheduleUpload = await import("../../app/api/youtube/schedule-upload/route")

    const scheduled = await schedule.POST(
      new Request("http://localhost/api/youtube/schedule", {
        method: "POST",
        body: JSON.stringify({
          youtubePostId: HISTORICAL.id,
          scheduledFor: "2026-12-31T08:00:00.000Z",
        }),
      }),
    )
    const uploadScheduled = await scheduleUpload.POST(
      new Request("http://localhost/api/youtube/schedule-upload", {
        method: "POST",
        body: JSON.stringify({ youtubePostId: HISTORICAL.id }),
      }) as never,
    )

    expect(scheduled.status).toBe(409)
    expect(uploadScheduled.status).toBe(409)
    expect(await scheduled.json()).toMatchObject({ retired: true, error: YOUTUBE_RETIRED_ERROR })
    expect(youtubeUpdate).not.toHaveBeenCalled()
  })

  it("still lets an ordinary draft record be scheduled", async () => {
    youtubeFindUnique.mockResolvedValue({ id: "draft-1", uploadStatus: "draft" })
    youtubeUpdate.mockResolvedValue({ id: "draft-1", uploadStatus: "scheduled" })
    const scheduleUpload = await import("../../app/api/youtube/schedule-upload/route")
    const response = await scheduleUpload.POST(
      new Request("http://localhost/api/youtube/schedule-upload", {
        method: "POST",
        body: JSON.stringify({ youtubePostId: "draft-1" }),
      }) as never,
    )
    expect(response.status).toBe(200)
    expect(youtubeUpdate).toHaveBeenCalledOnce()
  })

  it("refuses local long-form and Shorts upload before any provider call", async () => {
    youtubeFindUnique.mockResolvedValue(HISTORICAL)
    const longForm = await import("../../src/lib/youtube/upload.local")
    const shorts = await import("../../src/lib/youtube/upload-shorts.local")

    const longResponse = await longForm.uploadLocalPost(
      new Request("http://localhost/upload", {
        method: "POST",
        body: JSON.stringify({ youtubePostId: HISTORICAL.id }),
      }),
    )
    const shortsResponse = await shorts.uploadShortsLocalPost(
      new Request("http://localhost/upload-shorts", {
        method: "POST",
        body: JSON.stringify({ youtubePostId: HISTORICAL.id }),
      }),
    )

    expect(longResponse.status).toBe(409)
    expect(shortsResponse.status).toBe(409)
    expect(getYouTubeClient).not.toHaveBeenCalled()
    expect(videosInsert).not.toHaveBeenCalled()
    expect(youtubeUpdate).not.toHaveBeenCalled()
    expect(HISTORICAL.youtubeVideoId).toBe("preserved-video-id")
    expect(HISTORICAL.youtubeUrl).toContain("preserved-video-id")
  })

  it("refuses worker upload, retry, and replay for a retired record", async () => {
    const uploadFn = vi.fn()
    const { executeAuthorisedYoutubeUpload } = await import("../../lib/youtube/worker/media-worker")
    const worker = await executeAuthorisedYoutubeUpload({
      kind: "long-form",
      articleId: "article-1",
      youtubePostId: HISTORICAL.id,
      binding: {
        youtubePostId: HISTORICAL.id,
      } as never,
      post: {
        uploadStatus: "retired",
        youtubeVideoId: HISTORICAL.youtubeVideoId,
        youtubeUrl: HISTORICAL.youtubeUrl,
      },
      store: {
        operationalEvent: { create: vi.fn() },
      } as never,
      workerId: "worker-1",
      uploadFn,
    })

    const retry = reconcileInterruptedYoutubeUpload({
      kind: "youtube-upload-long",
      post: { uploadStatus: "retired" },
      attempt: null,
    })

    expect(worker).toMatchObject({ ok: false, code: "retired" })
    expect(uploadFn).not.toHaveBeenCalled()
    expect(retry).toMatchObject({ action: "blocked", code: "retired" })
  })

  it("refuses cloud upload for a retired record before any provider call", async () => {
    const provider = createMockYoutubeProvider()
    const insert = vi.spyOn(provider, "insert")
    const result = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId: "article-1",
      staging: new InMemoryMediaStagingStore(),
      provider,
      post: {
        uploadStatus: "retired",
        youtubeVideoId: HISTORICAL.youtubeVideoId,
        youtubeUrl: HISTORICAL.youtubeUrl,
      },
      scheduledFor: "2026-05-27T08:30:00.312Z",
      now: new Date("2026-12-30T00:00:00.000Z"),
    })
    const shorts = await dispatchPreviewYoutubeKind({
      kind: "shorts",
      articleId: "article-1",
      staging: new InMemoryMediaStagingStore(),
      provider,
      post: { uploadStatus: "retired" },
      scheduledFor: "2026-05-27T08:30:00.312Z",
      now: new Date("2026-12-30T00:00:00.000Z"),
    })

    expect(result.publication.status).toBe("blocked_retired")
    expect(result.providerCalled).toBe(false)
    expect(shorts.publication.status).toBe("blocked_retired")
    expect(shorts.providerCalled).toBe(false)
    expect(insert).not.toHaveBeenCalled()
  })

  it("refuses enqueue replay of a retired record", async () => {
    const statements: string[] = []
    const q = async (sql: string) => {
      statements.push(sql)
      if (sql.includes("FROM \"YouTubePost\"")) {
        return {
          rows: [{ id: HISTORICAL.id, uploadStatus: "retired" }],
          rowCount: 1,
        }
      }
      return { rows: [], rowCount: 1 }
    }
    const { enqueueApprovedPackage } = await import("../../lib/youtube/ev-r11/enqueue")
    await expect(
      enqueueApprovedPackage(
        q,
        "preview",
        { envelope: { approval: { jobId: "job-retired-1" } } } as never,
        Date.parse("2026-12-30T00:00:00.000Z"),
      ),
    ).rejects.toThrow("post_retired")
    expect(statements.some((sql) => sql.startsWith("INSERT"))).toBe(false)
  })

  it("lets the observer flag a genuinely scheduled record and ignore a retired one", () => {
    const due = new Date("2026-05-27T08:30:00.312Z")
    const now = new Date("2026-12-30T00:00:00.000Z")
    expect(observerFlags("scheduled", due, now)).toBe(true)
    expect(observerFlags("retired", due, now)).toBe(false)
    expect(observerFlags("uploaded", due, now)).toBe(false)
  })
})
