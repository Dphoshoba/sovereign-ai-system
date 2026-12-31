/**
 * EV-OPS-08C-V — Infrastructure verification helpers + dispatch hardening.
 * Mocked / synthetic only. No live providers, migrations, or deploys.
 */
import { describe, expect, it } from "vitest"
import {
  InMemoryMediaStagingStore,
  cloudMediaObjectKey,
  confirmPublishAtMatchesAuthorisedSchedule,
  createMockYoutubeProvider,
  dispatchPreviewYoutubeKind,
  runPreviewYoutubeStagingDispatch,
  type MockYoutubeProvider,
} from "../../lib/youtube/cloud-staging"
import {
  PRODUCTION_SUPABASE_PROJECT_REF,
  APPROVED_PREVIEW_PROJECT_REF,
  classifyPreviewIsolation,
} from "../../lib/youtube/cloud-staging/preview-isolation"

describe("EV-OPS-08C-V M4 — publishAt exact match", () => {
  const authorised = "2026-12-20T20:30:00.000Z"

  it("accepts exact provider-confirmed publishAt", () => {
    const result = confirmPublishAtMatchesAuthorisedSchedule({
      authorisedScheduledFor: authorised,
      providerApprovedPublishAt: authorised,
    })
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.approvedPublishAt).toBe(authorised)
  })

  it("rejects missing approved publishAt", () => {
    const result = confirmPublishAtMatchesAuthorisedSchedule({
      authorisedScheduledFor: authorised,
      providerApprovedPublishAt: null,
    })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.code).toBe("missing_approved_publish_at")
  })

  it("rejects inconsistent publishAt", () => {
    const result = confirmPublishAtMatchesAuthorisedSchedule({
      authorisedScheduledFor: authorised,
      providerApprovedPublishAt: "2026-12-20T20:31:00.000Z",
    })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.code).toBe("inconsistent_publish_at")
  })

  it("rejects unexpected / unparseable publishAt", () => {
    const result = confirmPublishAtMatchesAuthorisedSchedule({
      authorisedScheduledFor: authorised,
      providerApprovedPublishAt: "not-a-time",
    })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.code).toBe("unexpected_publish_at")
  })
})

describe("EV-OPS-08C-V M4 — hash verify + schedule gate in dispatch", () => {
  async function stageTiny(articleId: string) {
    const store = new InMemoryMediaStagingStore()
    const bytes = new Uint8Array([1, 2, 3, 4, 5])
    const key = cloudMediaObjectKey(articleId, "long")
    const staged = await store.stage({
      articleId,
      kind: "long-form",
      objectKey: key,
      bytes,
    })
    if (!staged.ok) throw new Error("stage failed")
    return { store, sha: staged.object.sha256, key }
  }

  it("verifies accepted media hash before provider call", async () => {
    const articleId = "art-08cv-hash"
    const { store, sha } = await stageTiny(articleId)
    const result = await runPreviewYoutubeStagingDispatch({
      articleId,
      staging: store,
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      preferPrivatePublishAt: true,
      dispatchShorts: false,
      expectedLongSha256: sha,
    })
    expect(result.long?.hashVerified).toBe(true)
    expect(result.long?.providerCalled).toBe(true)
    expect(result.long?.schedule.status).toBe("scheduled")
  })

  it("refuses dispatch when staged media hash mismatches approved fingerprint", async () => {
    const articleId = "art-08cv-corrupt"
    const { store, key, sha } = await stageTiny(articleId)
    store.corruptForTest(key)
    const result = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId,
      staging: store,
      provider: createMockYoutubeProvider(),
      post: {},
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      preferPrivatePublishAt: true,
      expectedSha256: sha,
    })
    expect(result.providerCalled).toBe(false)
    expect(result.hashVerified).toBe(false)
    expect(result.schedule.status).toBe("not_scheduled")
    // Corrupt bytes: approved gate may fail on staged metadata mismatch first,
    // or recompute verify rejects — either way zero provider calls.
    expect(
      result.directorAlert?.code === "media_hash_rejected" ||
        result.directorAlert?.code === "approved_sha256_mismatch",
    ).toBe(true)
  })

  it("does not mark scheduled when provider publishAt mismatches authorised instant", async () => {
    const articleId = "art-08cv-mismatch"
    const { store, sha } = await stageTiny(articleId)
    const badProvider: MockYoutubeProvider = {
      async insert() {
        return {
          videoId: "mock-wrong-time",
          privacyStatus: "private",
          approvedPublishAt: "2026-12-20T21:00:00.000Z",
          schedulingAccepted: true,
        }
      },
    }
    const result = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId,
      staging: store,
      provider: badProvider,
      post: {},
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      preferPrivatePublishAt: true,
      expectedSha256: sha,
    })
    expect(result.providerCalled).toBe(true)
    expect(result.schedule.status).toBe("not_scheduled")
    expect(result.publication.status).toBe("private_only")
    expect(result.publishAtRejectCode).toBe("inconsistent_publish_at")
    expect(result.directorAlert?.code).toBe("publish_at_rejected")
  })
})

describe("EV-OPS-08C-V isolation classification (no credentials)", () => {
  it("rejects Production project ref and accepts approved Preview identity", () => {
    expect(PRODUCTION_SUPABASE_PROJECT_REF).toBe("kqptdgbttfuqkzxzbazw")
    expect(APPROVED_PREVIEW_PROJECT_REF).toBe("emmzoeeaznhpwevqprkn")
    expect(
      classifyPreviewIsolation({
        observedProjectRef: PRODUCTION_SUPABASE_PROJECT_REF,
      }).ok,
    ).toBe(false)
    expect(
      classifyPreviewIsolation({
        observedProjectRef: APPROVED_PREVIEW_PROJECT_REF,
      }).ok,
    ).toBe(true)
  })
})
