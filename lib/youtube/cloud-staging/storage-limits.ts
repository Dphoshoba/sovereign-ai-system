/**
 * Storage size-limit constants for Preview YouTube staging (EV-OPS-08C-YT).
 * No billing or plan changes. Live probes are READ ONLY when credentials exist.
 */

/** Free-plan / default global max upload (Supabase docs). */
export const SUPABASE_FREE_MAX_FILE_BYTES = 50 * 1024 * 1024

/** Historical PoP Long master size that hit EntityTooLarge on article-images. */
export const YOUTUBE_LONG_TARGET_BYTES = 122_479_306

/** Design headroom for a dedicated video-masters bucket on Pro-class limits. */
export const VIDEO_MASTERS_DESIGN_LIMIT_BYTES = 256 * 1024 * 1024

/** Synthetic staging tests must exercise objects strictly above Free max. */
export const SYNTHETIC_OVER_FREE_CAP_BYTES = SUPABASE_FREE_MAX_FILE_BYTES + 1

export type StorageCapacityVerdict =
  | {
      ok: true
      plannedBytes: number
      limitBytes: number
      headroomBytes: number
    }
  | {
      ok: false
      code: "exceeds_limit"
      plannedBytes: number
      limitBytes: number
      shortfallBytes: number
    }

/**
 * Pure capacity check — never mutates billing or bucket settings.
 */
export function assertStagingCapacity(input: {
  plannedBytes: number
  limitBytes: number
}): StorageCapacityVerdict {
  if (input.plannedBytes <= input.limitBytes) {
    return {
      ok: true,
      plannedBytes: input.plannedBytes,
      limitBytes: input.limitBytes,
      headroomBytes: input.limitBytes - input.plannedBytes,
    }
  }
  return {
    ok: false,
    code: "exceeds_limit",
    plannedBytes: input.plannedBytes,
    limitBytes: input.limitBytes,
    shortfallBytes: input.plannedBytes - input.limitBytes,
  }
}

export function supportsYoutubeLongMaster(limitBytes: number): boolean {
  return assertStagingCapacity({
    plannedBytes: YOUTUBE_LONG_TARGET_BYTES,
    limitBytes,
  }).ok
}
