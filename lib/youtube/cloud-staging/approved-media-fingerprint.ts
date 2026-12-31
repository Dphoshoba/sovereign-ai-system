/**
 * Independently approved media fingerprints (EV-OPS-08C-V2 M2).
 *
 * Staged-object self-hash is NOT an approval. Long and Shorts must carry a
 * separately approved SHA-256 before any provider dispatch. Missing,
 * malformed, or mismatched fingerprints block with zero provider calls.
 */

import { sha256HexEquals } from "./sha256"

const HEX_64 = /^[0-9a-fA-F]{64}$/

export type ApprovedMediaFingerprintFailureCode =
  | "missing_approved_sha256"
  | "malformed_approved_sha256"
  | "approved_sha256_mismatch"

export type ApprovedMediaFingerprintResult =
  | { ok: true; approvedSha256: string }
  | {
      ok: false
      code: ApprovedMediaFingerprintFailureCode
      detail: string
    }

/**
 * Require a well-formed independently approved SHA-256 hex digest.
 * Does not compare against staged bytes — use with staging.verify after.
 */
export function requireApprovedMediaSha256(
  approvedSha256: string | null | undefined,
): ApprovedMediaFingerprintResult {
  if (approvedSha256 == null || String(approvedSha256).trim() === "") {
    return {
      ok: false,
      code: "missing_approved_sha256",
      detail:
        "Independently approved SHA-256 is required before provider dispatch; staged self-hash is not approval.",
    }
  }
  const trimmed = String(approvedSha256).trim()
  if (!HEX_64.test(trimmed)) {
    return {
      ok: false,
      code: "malformed_approved_sha256",
      detail: `Approved SHA-256 must be 64 hex characters; got length ${trimmed.length}.`,
    }
  }
  return { ok: true, approvedSha256: trimmed.toLowerCase() }
}

/**
 * Gate: approved fingerprint must be present/well-formed AND equal staged SHA.
 */
export function gateApprovedMediaFingerprint(input: {
  approvedSha256: string | null | undefined
  stagedSha256: string
}): ApprovedMediaFingerprintResult {
  const required = requireApprovedMediaSha256(input.approvedSha256)
  if (!required.ok) return required
  if (!sha256HexEquals(input.stagedSha256, required.approvedSha256)) {
    return {
      ok: false,
      code: "approved_sha256_mismatch",
      detail: `Staged SHA-256 ${input.stagedSha256} does not match independently approved ${required.approvedSha256}.`,
    }
  }
  return { ok: true, approvedSha256: required.approvedSha256 }
}
