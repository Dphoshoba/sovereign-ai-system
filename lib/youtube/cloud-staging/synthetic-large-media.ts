/**
 * Synthetic media larger than Free Supabase 50 MB for staging tests.
 * Mocked only — never uploaded to live YouTube or real buckets.
 */

import { createHash } from "node:crypto"
import {
  SYNTHETIC_OVER_FREE_CAP_BYTES,
  YOUTUBE_LONG_TARGET_BYTES,
} from "./storage-limits"
import { sha256Bytes } from "./sha256"

export type SyntheticLargeMediaKind = "long-form" | "shorts"

export type SyntheticLargeMediaFixture = {
  kind: SyntheticLargeMediaKind
  /** Declared / actual byte length (> Free 50 MB for Long staging tests). */
  byteLength: number
  sha256: string
  /** Compact fill byte used to materialise Buffer when needed. */
  fillByte: number
  contentType: string
}

/**
 * Build a deterministic large fixture descriptor and optional materialised bytes.
 * Prefer descriptor-only for capacity math; materialise only in staging smoke tests.
 */
export function createSyntheticLargeMediaFixture(input: {
  kind: SyntheticLargeMediaKind
  byteLength?: number
  fillByte?: number
}): SyntheticLargeMediaFixture & { materialise: () => Uint8Array } {
  const byteLength =
    input.byteLength ??
    (input.kind === "long-form"
      ? YOUTUBE_LONG_TARGET_BYTES
      : SYNTHETIC_OVER_FREE_CAP_BYTES)
  const fillByte = input.fillByte ?? (input.kind === "long-form" ? 0x4c : 0x53)

  // Hash without allocating the full buffer: hash(length || fill).
  const sha256 = createHash("sha256")
    .update(`synthetic-large|${input.kind}|${byteLength}|${fillByte}`)
    .digest("hex")

  return {
    kind: input.kind,
    byteLength,
    sha256,
    fillByte,
    contentType: "video/mp4",
    materialise: () => {
      const buf = Buffer.alloc(byteLength, fillByte)
      return new Uint8Array(buf)
    },
  }
}

/**
 * Materialise a just-over-Free-cap object for real in-memory staging smoke.
 * Uses SYNTHETIC_OVER_FREE_CAP_BYTES (~50 MB+1) — not the full 122 MB Long —
 * so CI memory stays bounded while still proving >50 MB staging.
 */
export function materialiseOverFreeCapFixture(kind: SyntheticLargeMediaKind): {
  bytes: Uint8Array
  sha256: string
  byteLength: number
  kind: SyntheticLargeMediaKind
} {
  const byteLength = SYNTHETIC_OVER_FREE_CAP_BYTES
  const fillByte = kind === "long-form" ? 0x4c : 0x53
  const bytes = new Uint8Array(Buffer.alloc(byteLength, fillByte))
  return {
    kind,
    bytes,
    byteLength,
    sha256: sha256Bytes(bytes),
  }
}
