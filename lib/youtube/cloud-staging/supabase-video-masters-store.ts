/**
 * Real Preview Supabase video-masters MediaStagingStore (EV-OPS-08C / R1).
 *
 * Behind PREVIEW_VIDEO_MASTERS_STAGING=1 (default OFF).
 * Credentials: EV_PREVIEW_* only. Fail-closed on Production. Never logs secrets.
 *
 * R1:
 * - Immutable versioned keys (no upsert:true)
 * - Reuse matching objects after independent SHA-256 verify
 * - Refuse conflicting existing objects
 * - Optional genuine TUS resumable path for large objects
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { requireApprovedMediaSha256 } from "./approved-media-fingerprint"
import {
  isPreviewVideoMastersStagingArmed,
  runControlledPreviewPreflight,
} from "./controlled-preview-preflight"
import { DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES } from "./director-infra-evidence"
import {
  buildImmutableMediaObjectKey,
  mediaKindToKeySegment,
} from "./immutable-media-keys"
import { isCloudRelativeObjectKey } from "./object-keys"
import { loadEvPreviewCredentials } from "./preview-credentials"
import { parseProjectRefFromApiUrl } from "./preview-project-identity"
import { APPROVED_PREVIEW_PROJECT_REF } from "./preview-isolation"
import { sha256Bytes, sha256HexEquals } from "./sha256"
import { gateStagingCapacityAndPolicy } from "./staging-capacity-gate"
import type {
  MediaStagingStore,
  StageMediaInput,
  StageMediaResult,
  StagedMediaObject,
  VerifyStagedResult,
} from "./types"
import {
  MemoryUploadUrlStore,
  runResumableTusStage,
  SUPABASE_TUS_CHUNK_BYTES,
  type PersistentUploadUrlStore,
  type TusResumableTransport,
} from "./tus-resumable-upload"
import {
  VIDEO_MASTERS_ALLOWED_MIME_TYPES,
  VIDEO_MASTERS_BUCKET_NAME,
} from "./video-masters-bucket"

export type SupabaseVideoMastersStoreOptions = {
  supabaseUrl: string
  serviceRoleKey: string
  bucketName?: string
  globalFileSizeLimitBytes?: number
  bucketFileSizeLimitBytes?: number
  /** Injected client for unit tests — skips network. */
  client?: SupabaseClient
  /** Bypass flag check only in unit tests. */
  allowWithoutFlag?: boolean
  env?: NodeJS.ProcessEnv
  /** Prefer TUS when byte length exceeds this (default 6 MiB). */
  tusThresholdBytes?: number
  /** Injected TUS transport (tests). */
  tusTransport?: TusResumableTransport
  /** Persistent TUS URL store (worker restart recovery). */
  tusUrlStore?: PersistentUploadUrlStore
  /** Force TUS even below threshold (tests). */
  forceTus?: boolean
}

type StorageBucketApi = {
  upload: (
    path: string,
    body: Uint8Array,
    options?: { contentType?: string; upsert?: boolean },
  ) => Promise<{ data: unknown; error: { message: string } | null }>
  download: (
    path: string,
  ) => Promise<{ data: Blob | null; error: { message: string } | null }>
  list: (
    path?: string,
  ) => Promise<{
    data: Array<{ name: string; metadata?: { size?: number }; updated_at?: string }> | null
    error: { message: string } | null
  }>
  remove: (
    paths: string[],
  ) => Promise<{ data: unknown; error: { message: string } | null }>
}

function asBucket(client: SupabaseClient, bucket: string): StorageBucketApi {
  return client.storage.from(bucket) as unknown as StorageBucketApi
}

/**
 * Construct a Preview-only store. Throws if preflight fails or flag is off
 * (unless allowWithoutFlag for tests).
 */
export function createSupabaseVideoMastersStore(
  options: SupabaseVideoMastersStoreOptions,
): MediaStagingStore & {
  stageImmutable: (
    input: StageMediaInput & { testRunId?: string; preferImmutableKey?: boolean },
  ) => Promise<StageMediaResult>
  removeOwnedKeys: (keys: string[]) => Promise<{ removed: string[] }>
} {
  const env = options.env ?? process.env
  if (!options.allowWithoutFlag && !isPreviewVideoMastersStagingArmed(env)) {
    throw new Error(
      "PREVIEW_VIDEO_MASTERS_STAGING is not armed (default OFF). Refuse live store.",
    )
  }

  const probeEnv = {
    ...env,
    EV_PREVIEW_SUPABASE_URL: options.supabaseUrl,
    EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: options.serviceRoleKey,
  }
  const isolation = runControlledPreviewPreflight({
    env: probeEnv,
    requireCredentials: false,
  })
  if (!isolation.ok) {
    throw new Error(`Preview preflight failed: ${isolation.code}`)
  }

  const apiIdentity = parseProjectRefFromApiUrl(options.supabaseUrl)
  if (
    !apiIdentity.ok ||
    apiIdentity.projectRef !== APPROVED_PREVIEW_PROJECT_REF ||
    isolation.credentials.looksLikeProduction
  ) {
    throw new Error("Production or non-Preview credentials detected — refuse store.")
  }

  const bucket = options.bucketName ?? VIDEO_MASTERS_BUCKET_NAME
  const globalLimit =
    options.globalFileSizeLimitBytes ??
    DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES
  const bucketLimit =
    options.bucketFileSizeLimitBytes ??
    DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES
  const tusThreshold =
    options.tusThresholdBytes ?? SUPABASE_TUS_CHUNK_BYTES
  const tusUrlStore = options.tusUrlStore ?? new MemoryUploadUrlStore()

  const client =
    options.client ??
    createClient(options.supabaseUrl, options.serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

  const storage = asBucket(client, bucket)

  async function readBytes(objectKey: string): Promise<Uint8Array | null> {
    const { data, error } = await storage.download(objectKey)
    if (error || !data) return null
    return new Uint8Array(await data.arrayBuffer())
  }

  async function resolveObjectKey(
    input: StageMediaInput & { testRunId?: string; preferImmutableKey?: boolean },
    approvedSha256: string,
    contentType: string,
  ): Promise<
    | { ok: true; objectKey: string }
    | { ok: false; code: "invalid_object_key"; detail: string }
  > {
    if (input.preferImmutableKey !== false && input.expectedSha256) {
      const built = buildImmutableMediaObjectKey({
        articleId: input.articleId,
        kind: input.kind,
        approvedSha256,
        contentType,
        testRunId: input.testRunId,
      })
      if (!built.ok) {
        return { ok: false, code: "invalid_object_key", detail: built.detail }
      }
      // Immutable fingerprint key wins over caller-supplied legacy keys.
      return { ok: true, objectKey: built.objectKey }
    }

    if (!isCloudRelativeObjectKey(input.objectKey)) {
      return {
        ok: false,
        code: "invalid_object_key",
        detail: "Laptop/absolute object key refused.",
      }
    }
    return { ok: true, objectKey: input.objectKey }
  }

  async function stageWithImmutableSemantics(
    input: StageMediaInput & { testRunId?: string; preferImmutableKey?: boolean },
  ): Promise<StageMediaResult> {
    const bytes =
      input.bytes instanceof Buffer
        ? new Uint8Array(input.bytes)
        : new Uint8Array(input.bytes)

    if (bytes.byteLength === 0) {
      return {
        ok: false,
        code: "empty_bytes",
        detail: "Cannot stage empty media.",
      }
    }

    const approved = requireApprovedMediaSha256(input.expectedSha256)
    if (!approved.ok) {
      return { ok: false, code: "sha256_mismatch", detail: approved.detail }
    }

    const contentType = input.contentType || "application/octet-stream"
    const keyResolved = await resolveObjectKey(
      { ...input, preferImmutableKey: input.preferImmutableKey ?? true },
      approved.approvedSha256,
      contentType,
    )
    if (!keyResolved.ok) {
      return keyResolved
    }
    const objectKey = keyResolved.objectKey

    const gate = gateStagingCapacityAndPolicy({
      plannedBytes: bytes.byteLength,
      objectKey,
      approvedSha256: approved.approvedSha256,
      contentType,
      globalFileSizeLimitBytes: globalLimit,
      bucketFileSizeLimitBytes: bucketLimit,
      bucketName: bucket,
      allowedMimeTypes: VIDEO_MASTERS_ALLOWED_MIME_TYPES,
    })
    if (!gate.ok) {
      return {
        ok: false,
        code:
          gate.code === "exceeds_global_limit" ||
          gate.code === "exceeds_bucket_limit"
            ? "oversized"
            : "sha256_mismatch",
        detail: gate.detail,
      }
    }

    const actualSha = sha256Bytes(bytes)
    if (!sha256HexEquals(actualSha, approved.approvedSha256)) {
      return {
        ok: false,
        code: "sha256_mismatch",
        detail:
          "Byte SHA-256 does not match independently approved fingerprint.",
      }
    }

    // Reuse matching existing object after independent verification.
    const existing = await readBytes(objectKey)
    if (existing) {
      const existingSha = sha256Bytes(existing)
      if (sha256HexEquals(existingSha, approved.approvedSha256)) {
        return {
          ok: true,
          reused: true,
          resumed: false,
          resumedFromOffset: 0,
          object: {
            articleId: input.articleId,
            kind: input.kind,
            objectKey,
            sha256: existingSha,
            byteLength: existing.byteLength,
            contentType,
            stagedAt: input.stagedAt || new Date().toISOString(),
          },
        }
      }
      return {
        ok: false,
        code: "object_conflict",
        detail:
          "Existing object at immutable key has conflicting bytes — refuse overwrite (no upsert).",
      }
    }

    const useTus =
      options.forceTus || bytes.byteLength > tusThreshold || Boolean(options.tusTransport)

    if (useTus) {
      const tus = await runResumableTusStage({
        supabaseUrl: options.supabaseUrl,
        serviceRoleKey: options.serviceRoleKey,
        bucketName: bucket,
        objectKey,
        bytes,
        contentType,
        approvedSha256: approved.approvedSha256,
        downloadBytes: readBytes,
        urlStore: tusUrlStore,
        transport: options.tusTransport,
      })
      if (!tus.ok) {
        return {
          ok: false,
          code: tus.code === "sha256_mismatch" ? "sha256_mismatch" : "upload_failed",
          detail: tus.detail,
        }
      }
      return {
        ok: true,
        reused: false,
        resumed: tus.resumed,
        resumedFromOffset: tus.resumedFromOffset,
        object: {
          articleId: input.articleId,
          kind: input.kind,
          objectKey,
          sha256: tus.downloadVerifiedSha256,
          byteLength: bytes.byteLength,
          contentType,
          stagedAt: input.stagedAt || new Date().toISOString(),
        },
      }
    }

    // Standard upload — upsert explicitly false (immutable).
    const { error } = await storage.upload(objectKey, bytes, {
      contentType,
      upsert: false,
    })
    if (error) {
      const msg = error.message || ""
      if (/already exists|duplicate|resource already|409/i.test(msg)) {
        // Race: re-verify; reuse if match, else conflict.
        const raced = await readBytes(objectKey)
        if (raced && sha256HexEquals(sha256Bytes(raced), approved.approvedSha256)) {
          return {
            ok: true,
            reused: true,
            object: {
              articleId: input.articleId,
              kind: input.kind,
              objectKey,
              sha256: approved.approvedSha256,
              byteLength: raced.byteLength,
              contentType,
              stagedAt: input.stagedAt || new Date().toISOString(),
            },
          }
        }
        return {
          ok: false,
          code: "object_conflict",
          detail: `Immutable upload refused existing object: ${msg}`,
        }
      }
      return {
        ok: false,
        code: "upload_failed",
        detail: `Supabase upload failed: ${msg}`,
      }
    }

    return {
      ok: true,
      reused: false,
      resumed: false,
      resumedFromOffset: 0,
      object: {
        articleId: input.articleId,
        kind: input.kind,
        objectKey,
        sha256: actualSha,
        byteLength: bytes.byteLength,
        contentType,
        stagedAt: input.stagedAt || new Date().toISOString(),
      },
    }
  }

  return {
    async stage(input: StageMediaInput): Promise<StageMediaResult> {
      return stageWithImmutableSemantics({
        ...input,
        preferImmutableKey: true,
      })
    },

    stageImmutable: stageWithImmutableSemantics,

    async get(objectKey: string): Promise<StagedMediaObject | null> {
      const bytes = await readBytes(objectKey)
      if (!bytes) return null
      const parts = objectKey.split("/")
      const articleId = parts[1] || "unknown"
      const kindSeg = parts.includes("runs") ? parts[4] : parts[2]
      const kind =
        kindSeg === "shorts"
          ? ("shorts" as const)
          : kindSeg === "thumb"
            ? ("thumbnail" as const)
            : ("long-form" as const)
      return {
        articleId,
        kind,
        objectKey,
        sha256: sha256Bytes(bytes),
        byteLength: bytes.byteLength,
        contentType: "application/octet-stream",
        stagedAt: new Date(0).toISOString(),
      }
    },

    readBytes,

    async verify(
      objectKey: string,
      expectedSha256: string,
    ): Promise<VerifyStagedResult> {
      const approved = requireApprovedMediaSha256(expectedSha256)
      if (!approved.ok) {
        return { ok: false, code: "sha256_mismatch", detail: approved.detail }
      }
      const bytes = await readBytes(objectKey)
      if (!bytes) {
        return { ok: false, code: "not_found", detail: `Missing ${objectKey}` }
      }
      const sha = sha256Bytes(bytes)
      if (!sha256HexEquals(sha, approved.approvedSha256)) {
        return {
          ok: false,
          code: "sha256_mismatch",
          detail: "Stored bytes failed approved SHA-256 verification.",
        }
      }
      return {
        ok: true,
        object: {
          articleId: objectKey.split("/")[1] || "unknown",
          kind: "long-form",
          objectKey,
          sha256: sha,
          byteLength: bytes.byteLength,
          contentType: "application/octet-stream",
          stagedAt: new Date().toISOString(),
        },
      }
    },

    async list(articleId: string): Promise<StagedMediaObject[]> {
      const prefix = `youtube-masters/${articleId}`
      const { data, error } = await storage.list(prefix)
      if (error || !data) return []
      return data.map((f) => ({
        articleId,
        kind: "long-form" as const,
        objectKey: `${prefix}/${f.name}`,
        sha256: "",
        byteLength: f.metadata?.size ?? 0,
        contentType: "application/octet-stream",
        stagedAt: f.updated_at || new Date().toISOString(),
      }))
    },

    async removeOwnedKeys(keys: string[]): Promise<{ removed: string[] }> {
      if (keys.length === 0) return { removed: [] }
      const { error } = await storage.remove(keys)
      if (error) return { removed: [] }
      return { removed: keys }
    },
  }
}

/**
 * Build store from EV_PREVIEW_* env when flag armed. Fail closed otherwise.
 */
export function tryCreateArmedPreviewVideoMastersStore(
  env: NodeJS.ProcessEnv = process.env,
):
  | { ok: true; store: MediaStagingStore }
  | { ok: false; code: string; detail: string } {
  if (!isPreviewVideoMastersStagingArmed(env)) {
    return {
      ok: false,
      code: "flag_off",
      detail: "PREVIEW_VIDEO_MASTERS_STAGING default OFF.",
    }
  }
  const loaded = loadEvPreviewCredentials(env)
  if (!loaded.ok) {
    return { ok: false, code: loaded.code, detail: loaded.detail }
  }
  try {
    const store = createSupabaseVideoMastersStore({
      supabaseUrl: loaded.bundle.supabaseUrl,
      serviceRoleKey: loaded.bundle.serviceRoleKey,
      env,
    })
    return { ok: true, store }
  } catch (e) {
    return {
      ok: false,
      code: "store_init_failed",
      detail: e instanceof Error ? e.message : "store init failed",
    }
  }
}

export type ResumableSupabaseSessionPlan = {
  status:
    | "planned_not_executed"
    | "live_blocked_flag_off"
    | "live_blocked_preflight"
  liveStageExecuted: false
  bucketName: string
  objectKey: string
  approvedSha256: string
  totalBytes: number
  chunkSizeBytes: number
  protocol: "tus"
}

export function planSupabaseResumableSession(input: {
  objectKey: string
  approvedSha256: string
  totalBytes: number
  chunkSizeBytes?: number
  env?: NodeJS.ProcessEnv
}): ResumableSupabaseSessionPlan {
  const env = input.env ?? process.env
  const armed = isPreviewVideoMastersStagingArmed(env)
  const preflight = runControlledPreviewPreflight({
    env,
    requireCredentials: true,
  })

  let status: ResumableSupabaseSessionPlan["status"] = "planned_not_executed"
  if (!armed) status = "live_blocked_flag_off"
  else if (!preflight.ok) status = "live_blocked_preflight"

  return {
    status,
    liveStageExecuted: false,
    bucketName: VIDEO_MASTERS_BUCKET_NAME,
    objectKey: input.objectKey,
    approvedSha256: input.approvedSha256.trim().toLowerCase(),
    totalBytes: input.totalBytes,
    chunkSizeBytes: input.chunkSizeBytes ?? SUPABASE_TUS_CHUNK_BYTES,
    protocol: "tus",
  }
}

export { mediaKindToKeySegment }
