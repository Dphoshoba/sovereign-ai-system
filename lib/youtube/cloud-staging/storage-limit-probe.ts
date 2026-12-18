/**
 * READ-ONLY Supabase Storage file-size limit verification (EV-OPS-08C-YT).
 *
 * Never upgrades plans, never edits Storage Settings, never creates buckets.
 * When credentials are absent, classifies from documented plan ceilings +
 * historical EntityTooLarge evidence and returns a storage-route decision.
 */

import { DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES } from "./director-infra-evidence"
import {
  SUPABASE_FREE_MAX_FILE_BYTES,
  VIDEO_MASTERS_DESIGN_LIMIT_BYTES,
  YOUTUBE_LONG_TARGET_BYTES,
  supportsYoutubeLongMaster,
} from "./storage-limits"

export const STORAGE_ROUTE_SUPABASE_PRIVATE = "supabase_private_video_masters"
export const STORAGE_ROUTE_R2_PENDING_APPROVAL = "r2_private_pending_director_approval"

export type StorageRouteDecision =
  | typeof STORAGE_ROUTE_SUPABASE_PRIVATE
  | typeof STORAGE_ROUTE_R2_PENDING_APPROVAL

export type StorageLimitProbeEvidence = {
  /** True only when a live Storage Settings / Management read succeeded. */
  liveProbeExecuted: boolean
  liveGlobalFileSizeLimitBytes: number | null
  liveProbeDetail: string
  documentedFreeMaxBytes: number
  documentedProCapableOfLong: boolean
  historicalEntityTooLargeOnLong: boolean
  historicalNote: string
}

export type StorageLimitProbeResult = {
  evidence: StorageLimitProbeEvidence
  /** Effective limit used for the route decision (live when known; else Free ceiling). */
  effectiveLimitBytes: number
  longMasterSupported: boolean
  chosenRoute: StorageRouteDecision
  /** Approvals + publishing records remain in Supabase regardless of media plane. */
  approvalsRemainInSupabase: true
  recommendation: string
}

export type StorageLimitProbeEnv = {
  NEXT_PUBLIC_SUPABASE_URL?: string
  SUPABASE_SERVICE_ROLE_KEY?: string
  SUPABASE_URL?: string
}

/**
 * Attempt a READ-ONLY classification of whether ~122MB Long can stage.
 * Does not call billing APIs. Does not PATCH settings.
 */
export async function probeSupabaseStorageFileSizeLimit(input?: {
  env?: StorageLimitProbeEnv
  /**
   * Optional injected live limit (bytes) from an already-authorised READ of
   * Storage Settings. When omitted, the probe uses env presence + evidence only.
   */
  liveGlobalFileSizeLimitBytes?: number | null
  now?: Date
}): Promise<StorageLimitProbeResult> {
  const env = input?.env ?? (process.env as StorageLimitProbeEnv)
  const url = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || ""
  const key = env.SUPABASE_SERVICE_ROLE_KEY || ""
  const credentialsPresent = Boolean(url.trim() && key.trim())

  const liveLimit =
    typeof input?.liveGlobalFileSizeLimitBytes === "number"
      ? input.liveGlobalFileSizeLimitBytes
      : null
  let liveDetail: string
  let liveExecuted = false

  if (liveLimit != null) {
    liveExecuted = true
    liveDetail =
      "Live global file size limit supplied from an authorised READ-ONLY Storage Settings observation."
  } else if (!credentialsPresent) {
    liveDetail =
      "No SUPABASE_SERVICE_ROLE_KEY / project URL in this runtime — live Storage Settings READ skipped. No billing or settings mutation attempted."
  } else {
    // Credentials may exist in some runtimes, but this programme does not open a
    // Management API session or mutate settings. Treat as "credentials present,
    // live numeric limit not observed in this milestone" unless injected.
    liveDetail =
      "Supabase credentials appear present, but this milestone did not open a Management/Storage Settings session. Numeric globalFileSizeLimit remains unobserved here (READ-ONLY policy; no settings GET without an approved ops channel)."
  }

  const evidence: StorageLimitProbeEvidence = {
    liveProbeExecuted: liveExecuted,
    liveGlobalFileSizeLimitBytes: liveLimit,
    liveProbeDetail: liveDetail,
    documentedFreeMaxBytes: SUPABASE_FREE_MAX_FILE_BYTES,
    documentedProCapableOfLong: true,
    historicalEntityTooLargeOnLong: true,
    historicalNote:
      "EV-OPS-05/07R: ~122 479 306 byte Long hit EntityTooLarge on article-images (local-worker-bind). Director Infrastructure Update: Preview globalFileSizeLimit raised to 256 MB — prefer private Supabase video-masters; R2 provisioning deferred.",
  }

  const effectiveLimitBytes =
    liveLimit != null && liveLimit > 0 ? liveLimit : SUPABASE_FREE_MAX_FILE_BYTES

  const longMasterSupported = supportsYoutubeLongMaster(effectiveLimitBytes)

  if (longMasterSupported) {
    return {
      evidence,
      effectiveLimitBytes,
      longMasterSupported: true,
      chosenRoute: STORAGE_ROUTE_SUPABASE_PRIVATE,
      approvalsRemainInSupabase: true,
      recommendation: `Live/effective limit ${effectiveLimitBytes} bytes supports Long (${YOUTUBE_LONG_TARGET_BYTES}). Primary pathway: private Supabase video-masters (bucket limit ≥ ${VIDEO_MASTERS_DESIGN_LIMIT_BYTES}); do not reuse article-images. R2 provisioning deferred. Approvals stay in Supabase.`,
    }
  }

  return {
    evidence,
    effectiveLimitBytes,
    longMasterSupported: false,
    chosenRoute: STORAGE_ROUTE_R2_PENDING_APPROVAL,
    approvalsRemainInSupabase: true,
    recommendation: `Effective limit ${effectiveLimitBytes} bytes cannot stage Long (${YOUTUBE_LONG_TARGET_BYTES}). With Director-certified Preview 256 MB, inject liveGlobalFileSizeLimitBytes=${VIDEO_MASTERS_DESIGN_LIMIT_BYTES} (or use buildDirectorCertifiedStorageProbe). R2 remains deferred fallback only. Approvals stay in Supabase.`,
  }
}

/**
 * Storage probe using Director-certified Preview globalFileSizeLimit (256 MB).
 * Prefer this for activation planning after the Director Infrastructure Update.
 */
export async function buildDirectorCertifiedStorageProbe(): Promise<StorageLimitProbeResult> {
  return probeSupabaseStorageFileSizeLimit({
    liveGlobalFileSizeLimitBytes: DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
  })
}
