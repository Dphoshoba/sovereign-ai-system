/**
 * EV-OPS-08C controlled Preview — preflight, adapter, E2E sim (mocked).
 * No live Preview writes in CI. No secrets. Fail closed on Production.
 */
import { describe, expect, it, vi } from "vitest"
import {
  EIGHT_DESTINATION_NAMES,
  EV_PREVIEW_SECRET_NAMES,
  PREVIEW_VIDEO_MASTERS_STAGING_FLAG,
  createSupabaseVideoMastersStore,
  isPreviewVideoMastersStagingArmed,
  loadEvPreviewCredentials,
  observeEvPreviewCredentials,
  planSupabaseResumableSession,
  runControlledPreviewE2eSimulation,
  runControlledPreviewPreflight,
  tryCreateArmedPreviewVideoMastersStore,
} from "../../lib/youtube/cloud-staging"

describe("EV-OPS-08C M1 — controlled Preview preflight", () => {
  it("passes isolation without credentials when not required", () => {
    const r = runControlledPreviewPreflight({
      env: {},
      requireCredentials: false,
    })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.projectRef).toBe("emmzoeeaznhpwevqprkn")
      expect(r.stagingFlagDefaultOff).toBe(true)
      expect(r.stagingFlagArmed).toBe(false)
    }
  })

  it("fail-closes when credentials required but EV_PREVIEW_* missing", () => {
    const r = runControlledPreviewPreflight({
      env: {},
      requireCredentials: true,
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("missing_preview_credentials")
  })

  it("fail-closes on Production project identity", () => {
    const r = runControlledPreviewPreflight({
      observedProjectRef: "kqptdgbttfuqkzxzbazw",
      requireCredentials: false,
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("production_ref_forbidden")
  })

  it("fail-closes when EV_PREVIEW URL looks like Production", () => {
    const r = runControlledPreviewPreflight({
      env: {
        EV_PREVIEW_SUPABASE_URL:
          "https://kqptdgbttfuqkzxzbazw.supabase.co",
        EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "x".repeat(20),
        EV_PREVIEW_DATABASE_URL:
          "postgresql://u:p@db.kqptdgbttfuqkzxzbazw.supabase.co:5432/postgres",
      },
      requireCredentials: true,
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("production_credential_detected")
  })

  it("observes only EV_PREVIEW_* names (not bare DATABASE_URL)", () => {
    const obs = observeEvPreviewCredentials({
      DATABASE_URL:
        "postgresql://u:p@db.emmzoeeaznhpwevqprkn.supabase.co:5432/postgres",
      SUPABASE_SERVICE_ROLE_KEY: "ignored",
    })
    expect(obs.hasDatabaseUrl).toBe(false)
    expect(obs.hasServiceRole).toBe(false)
    expect(EV_PREVIEW_SECRET_NAMES).toContain("EV_PREVIEW_DATABASE_URL")
    expect(obs.appsSecretsBindUrl).toContain("apps/security/secrets")
  })
})

describe("EV-OPS-08C M4 — adapter flag default OFF + approved SHA", () => {
  it("staging flag defaults off", () => {
    expect(isPreviewVideoMastersStagingArmed({})).toBe(false)
    expect(
      isPreviewVideoMastersStagingArmed({
        [PREVIEW_VIDEO_MASTERS_STAGING_FLAG]: "1",
      }),
    ).toBe(true)
  })

  it("refuses armed store creation when flag off", () => {
    const r = tryCreateArmedPreviewVideoMastersStore({})
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.code).toBe("flag_off")
  })

  it("throws when constructing live store without flag", () => {
    expect(() =>
      createSupabaseVideoMastersStore({
        supabaseUrl: "https://emmzoeeaznhpwevqprkn.supabase.co",
        serviceRoleKey: "test-key-not-secret",
        env: {},
      }),
    ).toThrow(/default OFF/)
  })

  it("stages via injected client only with approved SHA (flag bypass for test)", async () => {
    const upload = vi.fn(async () => ({ data: { path: "ok" }, error: null }))
    const download = vi.fn(async () => ({
      data: null,
      error: { message: "not found" },
    }))
    const list = vi.fn(async () => ({ data: [], error: null }))
    const client = {
      storage: {
        from: () => ({ upload, download, list }),
      },
    } as never

    const bytes = new Uint8Array([1, 2, 3, 4])
    const { sha256Bytes } = await import("../../lib/youtube/cloud-staging")
    const sha = sha256Bytes(bytes)

    const store = createSupabaseVideoMastersStore({
      supabaseUrl: "https://emmzoeeaznhpwevqprkn.supabase.co",
      serviceRoleKey: "test-key",
      allowWithoutFlag: true,
      client,
      env: {
        EV_PREVIEW_SUPABASE_URL: "https://emmzoeeaznhpwevqprkn.supabase.co",
        EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "test-key",
      },
    })

    const missing = await store.stage({
      articleId: "a1",
      kind: "long-form",
      objectKey: "youtube-masters/a1/long.bin",
      bytes,
      contentType: "video/mp4",
    })
    expect(missing.ok).toBe(false)
    expect(upload).not.toHaveBeenCalled()

    const ok = await store.stage({
      articleId: "a1",
      kind: "long-form",
      objectKey: "youtube-masters/a1/long.bin",
      bytes,
      expectedSha256: sha,
      contentType: "video/mp4",
    })
    expect(ok.ok).toBe(true)
    expect(upload).toHaveBeenCalledTimes(1)
    expect(upload.mock.calls[0][2]).toEqual(
      expect.objectContaining({ upsert: false }),
    )
    // Immutable key incorporates approved fingerprint (legacy objectKey ignored).
    expect(String(upload.mock.calls[0][0])).toContain(sha)
  })

  it("resumable session stays planned when flag off", () => {
    const plan = planSupabaseResumableSession({
      objectKey: "youtube-masters/a1/long.bin",
      approvedSha256: "a".repeat(64),
      totalBytes: 1000,
      env: {},
    })
    expect(plan.liveStageExecuted).toBe(false)
    expect(plan.status).toBe("live_blocked_flag_off")
  })
})

describe("EV-OPS-08C M6 — E2E simulation mocked eight destinations", () => {
  it("stages cloud keys, verifies hashes, mocks 8 destinations, laptop-off", async () => {
    const result = await runControlledPreviewE2eSimulation()
    expect(result.providerLive).toBe(false)
    expect(result.liveStageExecuted).toBe(false)
    expect(result.laptopIndependent).toBe(true)
    expect(result.youtube.hashVerifiedLong).toBe(true)
    expect(result.youtube.hashVerifiedShorts).toBe(true)
    expect(result.youtube.longScheduled).toBe(true)
    expect(result.youtube.shortsScheduled).toBe(true)
    expect(result.destinations).toHaveLength(8)
    expect(result.destinations.map((d) => d.name)).toEqual([
      ...EIGHT_DESTINATION_NAMES,
    ])
    expect(result.destinations.every((d) => d.providerLive === false)).toBe(
      true,
    )
  })
})

describe("EV-OPS-08C credentials loader", () => {
  it("loads Preview bundle when EV_PREVIEW_* present and Preview-scoped", () => {
    const loaded = loadEvPreviewCredentials({
      EV_PREVIEW_SUPABASE_URL: "https://emmzoeeaznhpwevqprkn.supabase.co",
      EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "role",
      EV_PREVIEW_DATABASE_URL:
        "postgresql://u:p@db.emmzoeeaznhpwevqprkn.supabase.co:5432/postgres",
    })
    expect(loaded.ok).toBe(true)
  })

  it("refuses Production bundle", () => {
    const loaded = loadEvPreviewCredentials({
      EV_PREVIEW_SUPABASE_URL: "https://kqptdgbttfuqkzxzbazw.supabase.co",
      EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "role",
      EV_PREVIEW_DATABASE_URL:
        "postgresql://u:p@db.kqptdgbttfuqkzxzbazw.supabase.co:5432/postgres",
    })
    expect(loaded.ok).toBe(false)
    if (!loaded.ok) expect(loaded.code).toBe("production_forbidden")
  })
})
