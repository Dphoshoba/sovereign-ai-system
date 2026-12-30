/**
 * Durable YouTube retirement.
 *
 * `uploadStatus = "retired"` is an administrative lifecycle state.
 * It is not `uploaded` and it is not a provider publication outcome.
 * Ordinary schedule and upload paths must refuse a retired record.
 * Restoration is not available through those routes.
 */

export const YOUTUBE_RETIRED_UPLOAD_STATUS = "retired"

export const YOUTUBE_RETIRED_ERROR =
  "YouTube record is retired and cannot be scheduled, uploaded, retried, or replayed."

export function isYoutubeUploadRetired(
  uploadStatus: string | null | undefined,
): boolean {
  return uploadStatus === YOUTUBE_RETIRED_UPLOAD_STATUS
}
