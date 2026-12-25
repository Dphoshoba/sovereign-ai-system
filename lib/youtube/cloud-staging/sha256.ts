/**
 * Accepted media SHA-256 helpers for cloud staging (EV-OPS-08A).
 * Pure crypto — no network, no Production writes.
 */

import { createHash } from "node:crypto"

export function sha256Bytes(bytes: Uint8Array | Buffer): string {
  return createHash("sha256").update(bytes).digest("hex")
}

export function sha256HexEquals(actual: string, expected: string): boolean {
  return (
    actual.length === 64 &&
    expected.length === 64 &&
    actual.toLowerCase() === expected.toLowerCase()
  )
}

/**
 * Reject corrupted or substituted media before any provider call.
 */
export function verifyAcceptedMediaSha256(input: {
  bytes: Uint8Array | Buffer
  expectedSha256: string
}):
  | { ok: true; sha256: string; byteLength: number }
  | { ok: false; code: "sha256_mismatch" | "empty_bytes"; detail: string; actualSha256?: string } {
  if (!input.bytes || input.bytes.byteLength === 0) {
    return { ok: false, code: "empty_bytes", detail: "Accepted media bytes are empty." }
  }
  const sha256 = sha256Bytes(input.bytes)
  if (!sha256HexEquals(sha256, input.expectedSha256)) {
    return {
      ok: false,
      code: "sha256_mismatch",
      detail: "Accepted media SHA-256 does not match the bound expectation.",
      actualSha256: sha256,
    }
  }
  return { ok: true, sha256, byteLength: input.bytes.byteLength }
}
