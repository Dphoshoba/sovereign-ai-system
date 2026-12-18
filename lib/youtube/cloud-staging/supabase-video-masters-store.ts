/**
 * Real Preview Supabase video-masters MediaStagingStore (EV-OPS-08C).
 *
 * Behind PREVIEW_VIDEO_MASTERS_STAGING=1 (default OFF).
 * Credentials: EV_PREVIEW_* only. Fail-closed on Production. Never logs secrets.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { requireApprovedMediaSha256 } from "./approved-media-fingerprint"
import {
  isPreviewVideoMastersStagingArmed,
  runControlledPreviewPreflight,
} from "./controlled-preview-preflight"
import { DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES } from "./director-infra-evidence"
import { isCloudRelativeObjectKey } from "./object-keys"
import { loadEvPreviewCredentials } from "./preview-credentials"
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
}

/**
 * Construct a Preview-only store. Throws if preflight fails or flag is off
 * (unless allowWithoutFlag for tests).
 */
export function createSupabaseVideoMastersStore(
  options: SupabaseVideoMastersStoreOptions,
): MediaStagingStore {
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
  // Storage client needs URL + service role; DB URL required only for migrate scripts.
  const isolation = runControlledPreviewPreflight({
    env: probeEnv,
    requireCredentials: false,
  })
  if (!isolation.ok) {
    throw new Error(`Preview preflight failed: ${isolation.code}`)
  }
  if (
    options.supabaseUrl.includes("kqptdgbttfuqkzxzbazw") ||
    isolation.credentials.looksLikeProduction
  ) {
    throw new Error("Production credentials detected — refuse store.")
  }

  const bucket = options.bucketName ?? VIDEO_MASTERS_BUCKET_NAME
  const globalLimit =
    options.globalFileSizeLimitBytes ??
    DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES
  const bucketLimit =
    options.bucketFileSizeLimitBytes ??
    DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES

  const client =
    options.client ??
    createClient(options.supabaseUrl, options.serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

  return {
    async stage(input: StageMediaInput): Promise<StageMediaResult> {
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
      const gate = gateStagingCapacityAndPolicy({
        plannedBytes: bytes.byteLength,
        objectKey: input.objectKey,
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

      if (!isCloudRelativeObjectKey(input.objectKey)) {
        return {
          ok: false,
          code: "sha256_mismatch",
          detail: "Laptop/absolute object key refused.",
        }
      }

      const { error } = await client.storage
        .from(bucket)
        .upload(input.objectKey, bytes, { contentType, upsert: true })
      if (error) {
        return {
          ok: false,
          code: "oversized",
          detail: `Supabase upload failed: ${error.message}`,
        }
      }

      return {
        ok: true,
        object: {
          articleId: input.articleId,
          kind: input.kind,
          objectKey: input.objectKey,
          sha256: actualSha,
          byteLength: bytes.byteLength,
          contentType,
          stagedAt: input.stagedAt || new Date().toISOString(),
        },
      }
    },

    async get(objectKey: string): Promise<StagedMediaObject | null> {
      const bytes = await this.readBytes(objectKey)
      if (!bytes) return null
      return {
        articleId: objectKey.split("/")[1] || "unknown",
        kind: "long-form",
        objectKey,
        sha256: sha256Bytes(bytes),
        byteLength: bytes.byteLength,
        contentType: "application/octet-stream",
        stagedAt: new Date(0).toISOString(),
      }
    },

    async readBytes(objectKey: string): Promise<Uint8Array | null> {
      const { data, error } = await client.storage
        .from(bucket)
        .download(objectKey)
      if (error || !data) return null
      return new Uint8Array(await data.arrayBuffer())
    },

    async verify(
      objectKey: string,
      expectedSha256: string,
    ): Promise<VerifyStagedResult> {
      const approved = requireApprovedMediaSha256(expectedSha256)
      if (!approved.ok) {
        return { ok: false, code: "sha256_mismatch", detail: approved.detail }
      }
      const bytes = await this.readBytes(objectKey)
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
      const { data, error } = await client.storage.from(bucket).list(prefix)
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
    chunkSizeBytes: input.chunkSizeBytes ?? 6 * 1024 * 1024,
  }
}
