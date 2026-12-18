/**
 * EV-OPS-08C-V2 — Approved media fingerprints, Preview RO verify, R2 checklist.
 * Mocked / synthetic only. No live providers, migrations, deploys, or spend.
 */
import { describe, expect, it, vi } from "vitest"
import {
  InMemoryMediaStagingStore,
  buildPreviewInfraVerifyReport,
  buildR2HumanActionsChecklist,
  cloudMediaObjectKey,
  createMockYoutubeProvider,
  dispatchPreviewYoutubeKind,
  gateApprovedMediaFingerprint,
  observeRuntimeAccessPresence,
  requireApprovedMediaSha256,
  runPreviewYoutubeStagingDispatch,
} from "../../lib/youtube/cloud-staging"

describe("EV-OPS-08C-V2 M2 — approved media fingerprint helpers", () => {
  it("rejects missing approved SHA", () => {
    const r = requireApprovedMediaSha256(undefined)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("missing_approved_sha256")
  })

  it("rejects malformed approved SHA", () => {
    const r = requireApprovedMediaSha256("abc123")
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("malformed_approved_sha256")
  })

  it("rejects mismatch against staged", () => {
    const r = gateApprovedMediaFingerprint({
      approvedSha256: "a".repeat(64),
      stagedSha256: "b".repeat(64),
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("approved_sha256_mismatch")
  })

  it("accepts matching well-formed approved SHA", () => {
    const sha = "c".repeat(64)
    const r = gateApprovedMediaFingerprint({
      approvedSha256: sha,
      stagedSha256: sha,
    })
    expect(r.ok).toBe(true)
  })
})

describe("EV-OPS-08C-V2 M2 — dispatch requires independent approved hash", () => {
  async function stageTiny(articleId: string, kind: "long" | "shorts" = "long") {
    const store = new InMemoryMediaStagingStore()
    const bytes = new Uint8Array([9, 8, 7, 6, 5])
    const key = cloudMediaObjectKey(articleId, kind)
    const staged = await store.stage({
      articleId,
      kind: kind === "long" ? "long-form" : "shorts",
      objectKey: key,
      bytes,
    })
    if (!staged.ok) throw new Error("stage failed")
    return { store, sha: staged.object.sha256, key }
  }

  it("blocks missing approved hash with zero provider calls (Long)", async () => {
    const articleId = "art-v2-missing"
    const { store } = await stageTiny(articleId)
    const insert = vi.fn()
    const provider = { insert }

    const result = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId,
      staging: store,
      provider,
      post: {},
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      preferPrivatePublishAt: true,
      // intentionally omit expectedSha256 — staged self-hash must not count
    })

    expect(result.providerCalled).toBe(false)
    expect(insert).not.toHaveBeenCalled()
    expect(result.approvedHashRejectCode).toBe("missing_approved_sha256")
    expect(result.directorAlert?.code).toBe("missing_approved_sha256")
    expect(result.schedule.status).toBe("not_scheduled")
  })

  it("blocks malformed approved hash with zero provider calls", async () => {
    const articleId = "art-v2-malformed"
    const { store } = await stageTiny(articleId)
    const insert = vi.fn()

    const result = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId,
      staging: store,
      provider: { insert },
      post: {},
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      expectedSha256: "not-a-sha",
    })

    expect(result.providerCalled).toBe(false)
    expect(insert).not.toHaveBeenCalled()
    expect(result.approvedHashRejectCode).toBe("malformed_approved_sha256")
  })

  it("blocks mismatched approved hash with zero provider calls", async () => {
    const articleId = "art-v2-mismatch"
    const { store } = await stageTiny(articleId)
    const insert = vi.fn()

    const result = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId,
      staging: store,
      provider: { insert },
      post: {},
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      expectedSha256: "d".repeat(64),
    })

    expect(result.providerCalled).toBe(false)
    expect(insert).not.toHaveBeenCalled()
    expect(result.approvedHashRejectCode).toBe("approved_sha256_mismatch")
  })

  it("blocks Shorts missing approved hash independently (zero provider calls)", async () => {
    const articleId = "art-v2-shorts-missing"
    const store = new InMemoryMediaStagingStore()
    const longStaged = await store.stage({
      articleId,
      kind: "long-form",
      objectKey: cloudMediaObjectKey(articleId, "long"),
      bytes: new Uint8Array([1, 2, 3]),
    })
    const shortsStaged = await store.stage({
      articleId,
      kind: "shorts",
      objectKey: cloudMediaObjectKey(articleId, "shorts"),
      bytes: new Uint8Array([4, 5, 6]),
    })
    if (!longStaged.ok || !shortsStaged.ok) throw new Error("stage failed")

    const insert = vi.fn(async (input: { kind: string }) => ({
      videoId: `mock-${input.kind}`,
      privacyStatus: "private" as const,
      approvedPublishAt: "2026-12-20T20:30:00.000Z",
      schedulingAccepted: true,
    }))

    const result = await runPreviewYoutubeStagingDispatch({
      articleId,
      staging: store,
      provider: { insert },
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      expectedLongSha256: longStaged.object.sha256,
      // Shorts approved hash omitted — must not call provider for Shorts
      expectedShortsSha256: null,
    })

    expect(result.long?.providerCalled).toBe(true)
    expect(result.shorts?.providerCalled).toBe(false)
    expect(result.shorts?.approvedHashRejectCode).toBe("missing_approved_sha256")
    expect(insert.mock.calls.every((c) => c[0].kind !== "shorts")).toBe(true)
  })

  it("dispatches when independently approved hash matches (Long + Shorts)", async () => {
    const articleId = "art-v2-ok"
    const store = new InMemoryMediaStagingStore()
    const longBytes = new Uint8Array([1, 1, 1])
    const shortsBytes = new Uint8Array([2, 2, 2])
    const longKey = cloudMediaObjectKey(articleId, "long")
    const shortsKey = cloudMediaObjectKey(articleId, "shorts")
    const longStaged = await store.stage({
      articleId,
      kind: "long-form",
      objectKey: longKey,
      bytes: longBytes,
    })
    const shortsStaged = await store.stage({
      articleId,
      kind: "shorts",
      objectKey: shortsKey,
      bytes: shortsBytes,
    })
    if (!longStaged.ok || !shortsStaged.ok) throw new Error("stage failed")

    const insert = vi.fn(createMockYoutubeProvider().insert)
    const result = await runPreviewYoutubeStagingDispatch({
      articleId,
      staging: store,
      provider: { insert },
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      expectedLongSha256: longStaged.object.sha256,
      expectedShortsSha256: shortsStaged.object.sha256,
    })

    expect(result.long?.hashVerified).toBe(true)
    expect(result.shorts?.hashVerified).toBe(true)
    expect(result.long?.providerCalled).toBe(true)
    expect(result.shorts?.providerCalled).toBe(true)
    expect(insert).toHaveBeenCalledTimes(2)
  })

  it("never treats staged self-hash alone as approval", async () => {
    const articleId = "art-v2-self"
    const { store, sha } = await stageTiny(articleId)
    const insert = vi.fn()
    // Passing staged hash is fine IF it is supplied as the independent approval.
    // Omitting it must fail even though staged.sha256 exists.
    const omitted = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId,
      staging: store,
      provider: { insert },
      post: {},
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
    })
    expect(omitted.providerCalled).toBe(false)
    expect(insert).not.toHaveBeenCalled()

    const withApproval = await dispatchPreviewYoutubeKind({
      kind: "long-form",
      articleId,
      staging: store,
      provider: createMockYoutubeProvider(),
      post: {},
      scheduledFor: "2026-12-20T20:30:00.000Z",
      now: new Date("2026-12-19T10:00:00.000Z"),
      expectedSha256: sha,
    })
    expect(withApproval.providerCalled).toBe(true)
    expect(withApproval.hashVerified).toBe(true)
  })
})

describe("EV-OPS-08C-V2 M3 — Preview infra verify classifiers", () => {
  it("reports unobserved entitlement and AiJob claim columns without credentials", () => {
    const presence = observeRuntimeAccessPresence({
      /* empty */
    } as NodeJS.ProcessEnv)
    const report = buildPreviewInfraVerifyReport({
      ...presence,
      appSecretsBoundCount: 0,
      prismaDeclaresClaimColumns: true,
      trackedSqlHasClaimColumns: false,
    })
    expect(report.isolation.ok).toBe(true)
    expect(report.previewProjectRef).toBe("emmzoeeaznhpwevqprkn")
    expect(
      report.findings.some(
        (f) =>
          f.topic === "storage_entitlement" && f.status === "unobserved",
      ),
    ).toBe(true)
    expect(
      report.findings.some(
        (f) =>
          f.topic === "aijob_claimed_by" &&
          f.status === "schema_declared_only",
      ),
    ).toBe(true)
    expect(report.previewActivationReady).toBe("partial_code_only")
    expect(report.humanActionsRequired.length).toBeGreaterThan(2)
  })
})

describe("EV-OPS-08C-V2 M4 — R2 human-actions checklist (deferred after Director update)", () => {
  it("defers R2; prefers video-masters; zero resources and zero spend", () => {
    const checklist = buildR2HumanActionsChecklist()
    expect(checklist.resourcesCreated).toBe(false)
    expect(checklist.spendIncurredAud).toBe(0)
    expect(checklist.mediaPlanePreferred).toBe("supabase_private_video_masters")
    expect(checklist.r2Provisioning).toBe("deferred")
    expect(checklist.controlPlane).toBe("supabase")
    expect(
      checklist.items.some((i) => i.id === "r2-0-deferred" || i.id === "r2-1-accept-principle"),
    ).toBe(true)
    expect(checklist.proposalSummary.resourcesCreated).toBe(false)
  })
})
