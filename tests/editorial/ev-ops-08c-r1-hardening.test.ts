/**
 * EV-OPS-08C-R1 — Final Infrastructure Hardening.
 * Negative + regression coverage for TUS resume, immutable keys, strict identity.
 * No live Preview writes. No secrets.
 */
import { describe, expect, it } from "vitest"
import {
  buildImmutableMediaObjectKey,
  buildSupabaseTusEndpoint,
  classifyResumption,
  createMockTusTransport,
  createSupabaseVideoMastersStore,
  filterCleanupKeysForTestRun,
  isObjectKeyOwnedByTestRun,
  loadEvPreviewCredentials,
  MemoryUploadUrlStore,
  observeEvPreviewCredentials,
  parseProjectRefFromApiUrl,
  parseProjectRefFromDatabaseUrl,
  runResumableTusStage,
  sha256Bytes,
  verifyStrictPreviewIdentity,
} from "../../lib/youtube/cloud-staging"

const PREVIEW = "emmzoeeaznhpwevqprkn"
const PROD = "kqptdgbttfuqkzxzbazw"

describe("EV-OPS-08C-R1 M3 — strict Preview identity (no substring)", () => {
  it("parses exact API host refs only", () => {
    const ok = parseProjectRefFromApiUrl(`https://${PREVIEW}.supabase.co`)
    expect(ok.ok).toBe(true)
    if (ok.ok) expect(ok.projectRef).toBe(PREVIEW)

    const storage = parseProjectRefFromApiUrl(
      `https://${PREVIEW}.storage.supabase.co`,
    )
    expect(storage.ok).toBe(true)

    // Substring decoy in path/query must NOT classify as Preview.
    const decoy = parseProjectRefFromApiUrl(
      `https://evil.example/${PREVIEW}.supabase.co`,
    )
    expect(decoy.ok).toBe(false)

    const prod = parseProjectRefFromApiUrl(`https://${PROD}.supabase.co`)
    expect(prod.ok).toBe(true)
    if (prod.ok) expect(prod.projectRef).toBe(PROD)
  })

  it("parses db host and Preview pooler username exactly", () => {
    const db = parseProjectRefFromDatabaseUrl(
      `postgresql://u:p@db.${PREVIEW}.supabase.co:5432/postgres`,
    )
    expect(db.ok).toBe(true)
    if (db.ok) expect(db.projectRef).toBe(PREVIEW)

    const pooler = parseProjectRefFromDatabaseUrl(
      `postgresql://postgres.${PREVIEW}:secret@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres`,
    )
    expect(pooler.ok).toBe(true)
    if (pooler.ok) {
      expect(pooler.projectRef).toBe(PREVIEW)
      expect(pooler.source).toBe("pooler_user")
    }

    // Substring in password must not count (host is not a Supabase db form).
    const decoy = parseProjectRefFromDatabaseUrl(
      `postgresql://u:contains-${PREVIEW}-x@postgres.example.com:5432/postgres`,
    )
    expect(decoy.ok).toBe(false)
  })

  it("rejects Production, unknown, mixed, and ambiguous identities", () => {
    const production = verifyStrictPreviewIdentity({
      apiUrl: `https://${PROD}.supabase.co`,
      databaseUrl: `postgresql://u:p@db.${PROD}.supabase.co:5432/postgres`,
    })
    expect(production.ok).toBe(false)
    if (!production.ok) expect(production.code).toBe("production_forbidden")

    const mixed = verifyStrictPreviewIdentity({
      apiUrl: `https://${PREVIEW}.supabase.co`,
      databaseUrl: `postgresql://u:p@db.${PROD}.supabase.co:5432/postgres`,
    })
    expect(mixed.ok).toBe(false)
    if (!mixed.ok) expect(mixed.code).toBe("mixed_identity")

    const unknown = verifyStrictPreviewIdentity({
      apiUrl: "https://abcdefghij1234567890.supabase.co",
      databaseUrl:
        "postgresql://u:p@db.abcdefghij1234567890.supabase.co:5432/postgres",
    })
    expect(unknown.ok).toBe(false)
    if (!unknown.ok) expect(unknown.code).toBe("unknown_project")

    const preview = verifyStrictPreviewIdentity({
      apiUrl: `https://${PREVIEW}.supabase.co`,
      databaseUrl: `postgresql://postgres.${PREVIEW}:x@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres`,
    })
    expect(preview.ok).toBe(true)
  })

  it("loadEvPreviewCredentials refuses mixed and Production without leaking secrets", () => {
    const mixed = loadEvPreviewCredentials({
      EV_PREVIEW_SUPABASE_URL: `https://${PREVIEW}.supabase.co`,
      EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "role-secret-value",
      EV_PREVIEW_DATABASE_URL: `postgresql://u:p@db.${PROD}.supabase.co:5432/postgres`,
    })
    expect(mixed.ok).toBe(false)
    if (!mixed.ok) {
      expect(mixed.code).toBe("mixed_identity")
      expect(JSON.stringify(mixed)).not.toContain("role-secret-value")
    }

    const obs = observeEvPreviewCredentials({
      EV_PREVIEW_SUPABASE_URL: `https://${PREVIEW}.supabase.co`,
      EV_PREVIEW_DATABASE_URL: `postgresql://u:p@db.${PROD}.supabase.co:5432/postgres`,
    })
    expect(obs.mixedIdentity).toBe(true)
    expect(obs.looksLikePreview).toBe(false)
  })
})

describe("EV-OPS-08C-R1 M2 — immutable versioned keys (no upsert)", () => {
  it("builds keys with article, kind, and fingerprint", () => {
    const sha = "a".repeat(64)
    const key = buildImmutableMediaObjectKey({
      articleId: "art-1",
      kind: "long-form",
      approvedSha256: sha,
      contentType: "video/mp4",
    })
    expect(key.ok).toBe(true)
    if (key.ok) {
      expect(key.objectKey).toBe(
        `youtube-masters/art-1/long/${sha}.mp4`,
      )
    }
  })

  it("scopes synthetic test-run keys and cleanup filter", () => {
    const sha = "b".repeat(64)
    const runId = "r1-testrun-001"
    const built = buildImmutableMediaObjectKey({
      articleId: "art-syn",
      kind: "shorts",
      approvedSha256: sha,
      contentType: "video/mp4",
      testRunId: runId,
    })
    expect(built.ok).toBe(true)
    if (!built.ok) return
    expect(isObjectKeyOwnedByTestRun(built.objectKey, "art-syn", runId)).toBe(
      true,
    )
    expect(
      isObjectKeyOwnedByTestRun(built.objectKey, "art-syn", "other-run"),
    ).toBe(false)

    const cleaned = filterCleanupKeysForTestRun({
      candidates: [
        built.objectKey,
        "youtube-masters/art-syn/long/cccc.mp4",
        `youtube-masters/art-syn/runs/other-run/long/${sha}.mp4`,
      ],
      articleId: "art-syn",
      testRunId: runId,
    })
    expect(cleaned).toEqual([built.objectKey])
  })

  it("reuses matching object and refuses conflicting overwrite (upsert false)", async () => {
    const bytes = new Uint8Array([9, 8, 7, 6])
    const sha = sha256Bytes(bytes)
    const other = new Uint8Array([1, 1, 1, 1])
    const storeMap = new Map<string, Uint8Array>()

    const upload = async (
      path: string,
      body: Uint8Array,
      opts?: { upsert?: boolean },
    ) => {
      expect(opts?.upsert).toBe(false)
      if (storeMap.has(path) && opts?.upsert !== true) {
        return { data: null, error: { message: "The resource already exists" } }
      }
      storeMap.set(path, body)
      return { data: { path }, error: null }
    }
    const download = async (path: string) => {
      const found = storeMap.get(path)
      if (!found) return { data: null, error: { message: "not found" } }
      return {
        data: {
          arrayBuffer: async () =>
            found.buffer.slice(
              found.byteOffset,
              found.byteOffset + found.byteLength,
            ),
        },
        error: null,
      }
    }

    const client = {
      storage: { from: () => ({ upload, download, list: async () => ({ data: [], error: null }), remove: async () => ({ data: [], error: null }) }) },
    } as never

    const store = createSupabaseVideoMastersStore({
      supabaseUrl: `https://${PREVIEW}.supabase.co`,
      serviceRoleKey: "test-key",
      allowWithoutFlag: true,
      client,
      tusThresholdBytes: 1024 * 1024,
      env: {
        EV_PREVIEW_SUPABASE_URL: `https://${PREVIEW}.supabase.co`,
        EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "test-key",
      },
    })

    const first = await store.stage({
      articleId: "art-imm",
      kind: "long-form",
      objectKey: "ignored-legacy.bin",
      bytes,
      expectedSha256: sha,
      contentType: "video/mp4",
    })
    expect(first.ok).toBe(true)
    if (first.ok) {
      expect(first.reused).toBeFalsy()
      expect(first.object.objectKey).toContain(sha)
    }

    const reuse = await store.stage({
      articleId: "art-imm",
      kind: "long-form",
      objectKey: "ignored-legacy.bin",
      bytes,
      expectedSha256: sha,
      contentType: "video/mp4",
    })
    expect(reuse.ok).toBe(true)
    if (reuse.ok) expect(reuse.reused).toBe(true)

    // True conflict: plant wrong bytes under the immutable key for `sha`.
    const targetKey = buildImmutableMediaObjectKey({
      articleId: "art-imm",
      kind: "long-form",
      approvedSha256: sha,
      contentType: "video/mp4",
    })
    expect(targetKey.ok).toBe(true)
    if (!targetKey.ok) return
    storeMap.set(targetKey.objectKey, other)

    const blocked = await store.stage({
      articleId: "art-imm",
      kind: "long-form",
      objectKey: "x",
      bytes,
      expectedSha256: sha,
      contentType: "video/mp4",
    })
    expect(blocked.ok).toBe(false)
    if (!blocked.ok) expect(blocked.code).toBe("object_conflict")
  })
})

describe("EV-OPS-08C-R1 M1 — genuine TUS resumable upload", () => {
  it("classifies restart-from-zero as NOT successful resumption", () => {
    expect(classifyResumption(0)).toEqual({
      resumed: false,
      resumedFromOffset: 0,
    })
    expect(classifyResumption(6 * 1024 * 1024).resumed).toBe(true)
  })

  it("builds Preview storage TUS endpoint from exact API URL", () => {
    expect(buildSupabaseTusEndpoint(`https://${PREVIEW}.supabase.co`)).toBe(
      `https://${PREVIEW}.storage.supabase.co/storage/v1/upload/resumable`,
    )
  })

  it("resumes from confirmed offset after interrupt; restart fails requireGenuineResume", async () => {
    const bytes = new Uint8Array(20)
    bytes.fill(7)
    const sha = sha256Bytes(bytes)
    const objectStore = new Map<string, Uint8Array>()
    const urlStore = new MemoryUploadUrlStore()
    const transport = createMockTusTransport({
      interruptAfterBytes: 8,
    })

    const objectKey = `youtube-masters/art-tus/long/${sha}.mp4`

    const first = await runResumableTusStage({
      supabaseUrl: `https://${PREVIEW}.supabase.co`,
      serviceRoleKey: "test-key",
      bucketName: "video-masters",
      objectKey,
      bytes,
      contentType: "video/mp4",
      approvedSha256: sha,
      urlStore,
      transport,
      chunkSizeBytes: 8,
      downloadBytes: async (key) => objectStore.get(key) ?? null,
    })
    expect(first.ok).toBe(false)
    if (!first.ok) expect(first.code).toBe("tus_failed")

    // Complete on resume — transport keeps offset map.
    const second = await runResumableTusStage({
      supabaseUrl: `https://${PREVIEW}.supabase.co`,
      serviceRoleKey: "test-key",
      bucketName: "video-masters",
      objectKey,
      bytes,
      contentType: "video/mp4",
      approvedSha256: sha,
      urlStore,
      transport,
      chunkSizeBytes: 8,
      requireGenuineResume: true,
      downloadBytes: async (key) => {
        // Simulate storage assemble after TUS success.
        objectStore.set(key, bytes)
        return objectStore.get(key) ?? null
      },
    })
    expect(second.ok).toBe(true)
    if (second.ok) {
      expect(second.resumed).toBe(true)
      expect(second.resumedFromOffset).toBe(8)
      expect(second.downloadVerifiedSha256).toBe(sha)
    }

    // Fresh transport with no prior offset — restart from zero must not count as resume.
    const fresh = createMockTusTransport()
    const restart = await runResumableTusStage({
      supabaseUrl: `https://${PREVIEW}.supabase.co`,
      serviceRoleKey: "test-key",
      bucketName: "video-masters",
      objectKey: `${objectKey}.fresh`,
      bytes,
      contentType: "video/mp4",
      approvedSha256: sha,
      transport: fresh,
      chunkSizeBytes: 8,
      requireGenuineResume: true,
      downloadBytes: async (key) => {
        objectStore.set(key, bytes)
        return bytes
      },
    })
    expect(restart.ok).toBe(false)
    if (!restart.ok) expect(restart.code).toBe("restart_not_resume")
  })

  it("recovers progress across worker-restart URL store snapshot", async () => {
    const bytes = new Uint8Array(16)
    bytes.fill(3)
    const sha = sha256Bytes(bytes)
    const offsets = new Map<string, number>()
    const urlStore = new MemoryUploadUrlStore()
    const transport = createMockTusTransport({
      interruptAfterBytes: 8,
      offsetByFingerprint: offsets,
    })

    const objectKey = `youtube-masters/art-wr/long/${sha}.mp4`
    await runResumableTusStage({
      supabaseUrl: `https://${PREVIEW}.supabase.co`,
      serviceRoleKey: "k",
      bucketName: "video-masters",
      objectKey,
      bytes,
      contentType: "video/mp4",
      approvedSha256: sha,
      urlStore,
      transport,
      chunkSizeBytes: 8,
      downloadBytes: async () => null,
    }).catch(() => undefined)

    const snap = urlStore.snapshot()
    const restoredStore = new MemoryUploadUrlStore()
    restoredStore.restore(snap)
    // Offsets survive in shared map (worker memory) + URL store for session identity.
    expect(offsets.size).toBeGreaterThan(0)

    const resumed = await runResumableTusStage({
      supabaseUrl: `https://${PREVIEW}.supabase.co`,
      serviceRoleKey: "k",
      bucketName: "video-masters",
      objectKey,
      bytes,
      contentType: "video/mp4",
      approvedSha256: sha,
      urlStore: restoredStore,
      transport,
      chunkSizeBytes: 8,
      requireGenuineResume: true,
      downloadBytes: async () => bytes,
    })
    expect(resumed.ok).toBe(true)
    if (resumed.ok) expect(resumed.resumed).toBe(true)
  })
})
