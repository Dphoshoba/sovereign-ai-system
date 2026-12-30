/**
 * Independently approved media fingerprint integrity (EV-OPS-08F).
 * Expected SHA-256 must come from an approval record. Observed SHA-256 is
 * recomputed from bytes. Self-reported expected/observed pairs cannot pass.
 */

import { requireApprovedMediaSha256 } from "../youtube/cloud-staging/approved-media-fingerprint"
import { sha256Bytes, sha256HexEquals } from "../youtube/cloud-staging/sha256"

export type BoundMediaIntegrityInput = {
  independentlyApprovedSha256: string | null | undefined
  bytes: Uint8Array | Buffer | null | undefined
  selfReportedExpectedSha256?: string
  selfReportedObservedSha256?: string
}

export type BoundMediaIntegrityResult =
  | { ok: true; sha256: string; byteLength: number }
  | { ok: false; reason: string }

export function verifyBoundMediaIntegrity(
  input: BoundMediaIntegrityInput,
): BoundMediaIntegrityResult {
  if (input.selfReportedExpectedSha256 || input.selfReportedObservedSha256) {
    return { ok: false, reason: "self_reported_expected_or_observed_rejected" }
  }

  const approved = requireApprovedMediaSha256(input.independentlyApprovedSha256)
  if (!approved.ok) {
    return { ok: false, reason: approved.code }
  }

  if (!input.bytes || input.bytes.byteLength === 0) {
    return { ok: false, reason: "missing_media" }
  }

  const observed = sha256Bytes(input.bytes)
  if (!sha256HexEquals(observed, approved.approvedSha256)) {
    return { ok: false, reason: "approved_sha256_mismatch" }
  }

  return { ok: true, sha256: observed, byteLength: input.bytes.byteLength }
}
