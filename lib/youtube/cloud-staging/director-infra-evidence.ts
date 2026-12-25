/**
 * Director-authoritative Preview infrastructure evidence (EV-OPS-08C activation).
 *
 * Source: Director Infrastructure Update after tip ~ad3b5891.
 * Never invents credentials. Does not apply migrations or create buckets.
 */

import { VIDEO_MASTERS_DESIGN_LIMIT_BYTES } from "./storage-limits"

/** Preview Supabase project (public identity). */
export const DIRECTOR_PREVIEW_PROJECT_REF = "emmzoeeaznhpwevqprkn"

/**
 * Director-certified Preview `globalFileSizeLimit` after raise.
 * 256 MiB — 50 MB restriction resolved for Preview.
 */
export const DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES =
  VIDEO_MASTERS_DESIGN_LIMIT_BYTES

/** Director-supplied Preview SQL observation (information_schema / indexes). */
export const DIRECTOR_PREVIEW_AIJOB_CLAIMED_BY_PRESENT = false
export const DIRECTOR_PREVIEW_AIJOB_CLAIMED_AT_PRESENT = false
export const DIRECTOR_PREVIEW_AIJOB_CLAIMED_BY_IDX_PRESENT = false

export type DirectorInfraEvidenceRegister = {
  recordedAtNote: string
  previewProjectRef: string
  globalFileSizeLimitBytes: number
  fiftyMbRestrictionResolved: true
  preferredMediaPlane: "supabase_private_video_masters"
  r2Provisioning: "deferred"
  aijob: {
    claimedByPresent: false
    claimedAtPresent: false
    claimedByIdxPresent: false
  }
  /** Matches STORAGE_ROUTE_SUPABASE_PRIVATE — kept literal to avoid import cycles. */
  chosenRoute: "supabase_private_video_masters"
  deferredRoute: "r2_private_pending_director_approval"
  resourcesCreated: false
  migrationApplied: false
  bucketCreated: false
  liveStageExecuted: false
}

/**
 * Immutable evidence register for activation planning.
 */
export function buildDirectorInfraEvidenceRegister(): DirectorInfraEvidenceRegister {
  return {
    recordedAtNote:
      "Director Infrastructure Update (authoritative) — Preview globalFileSizeLimit raised to 256 MB; prefer private Supabase video-masters; defer R2; AiJob claim columns/index absent on Preview.",
    previewProjectRef: DIRECTOR_PREVIEW_PROJECT_REF,
    globalFileSizeLimitBytes: DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
    fiftyMbRestrictionResolved: true,
    preferredMediaPlane: "supabase_private_video_masters",
    r2Provisioning: "deferred",
    aijob: {
      claimedByPresent: false,
      claimedAtPresent: false,
      claimedByIdxPresent: false,
    },
    chosenRoute: "supabase_private_video_masters",
    deferredRoute: "r2_private_pending_director_approval",
    resourcesCreated: false,
    migrationApplied: false,
    bucketCreated: false,
    liveStageExecuted: false,
  }
}

export function directorPreferredStorageRoute(): "supabase_private_video_masters" {
  return "supabase_private_video_masters"
}
