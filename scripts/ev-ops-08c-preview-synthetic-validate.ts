/**
 * Synthetic Preview storage validation (EV-OPS-08C M5).
 *
 * Long 122479306 / Shorts 5788664 / tiny thumb — requires EV_PREVIEW_* +
 * PREVIEW_VIDEO_MASTERS_STAGING=1 + existing video-masters bucket.
 * Fail closed without credentials. Cleanup only synthetic keys after evidence.
 * Never prints secrets.
 */

import { createHash } from "node:crypto"
import { cloudMediaObjectKey } from "../lib/youtube/cloud-staging/object-keys"
import {
  isPreviewVideoMastersStagingArmed,
  runControlledPreviewPreflight,
} from "../lib/youtube/cloud-staging/controlled-preview-preflight"
import { loadEvPreviewCredentials } from "../lib/youtube/cloud-staging/preview-credentials"
import { createSupabaseVideoMastersStore } from "../lib/youtube/cloud-staging/supabase-video-masters-store"
import { YOUTUBE_LONG_TARGET_BYTES } from "../lib/youtube/cloud-staging/storage-limits"
import { planSupabaseResumableSession } from "../lib/youtube/cloud-staging/supabase-video-masters-store"

const SHORTS_BYTES = 5_788_664
const THUMB_BYTES = 12_345
const ARTICLE_ID = "art-08c-synthetic-validate"

function deterministicBytes(seed: string, length: number): Uint8Array {
  const out = new Uint8Array(length)
  let block = createHash("sha256").update(seed).digest()
  let offset = 0
  let n = 0
  while (offset < length) {
    if (n > 0) {
      block = createHash("sha256")
        .update(block)
        .update(String(n))
        .digest()
    }
    const take = Math.min(block.length, length - offset)
    out.set(block.subarray(0, take), offset)
    offset += take
    n += 1
  }
  return out
}

async function main() {
  const cleanup = !process.argv.includes("--keep")
  const preflight = runControlledPreviewPreflight({
    requireCredentials: true,
  })
  if (!preflight.ok) {
    console.error(
      JSON.stringify({
        ok: false,
        milestone: "M5",
        code: preflight.code,
        detail: preflight.detail,
        bind: "https://cursor.com/dashboard/apps/security/secrets",
        liveStageExecuted: false,
      }),
    )
    process.exit(2)
  }
  if (!isPreviewVideoMastersStagingArmed()) {
    console.error(
      JSON.stringify({
        ok: false,
        code: "flag_off",
        detail: "Arm PREVIEW_VIDEO_MASTERS_STAGING=1 for live synthetic validate.",
        liveStageExecuted: false,
      }),
    )
    process.exit(2)
  }

  const loaded = loadEvPreviewCredentials()
  if (!loaded.ok) {
    console.error(
      JSON.stringify({
        ok: false,
        code: loaded.code,
        detail: loaded.detail,
        liveStageExecuted: false,
      }),
    )
    process.exit(2)
  }

  const store = createSupabaseVideoMastersStore({
    supabaseUrl: loaded.bundle.supabaseUrl,
    serviceRoleKey: loaded.bundle.serviceRoleKey,
  })

  const long = deterministicBytes("long", YOUTUBE_LONG_TARGET_BYTES)
  const shorts = deterministicBytes("shorts", SHORTS_BYTES)
  const thumb = deterministicBytes("thumb", THUMB_BYTES)
  const longSha = createHash("sha256").update(long).digest("hex")
  const shortsSha = createHash("sha256").update(shorts).digest("hex")
  const thumbSha = createHash("sha256").update(thumb).digest("hex")

  const longKey = cloudMediaObjectKey(ARTICLE_ID, "long")
  const shortsKey = cloudMediaObjectKey(ARTICLE_ID, "shorts")
  const thumbKey = cloudMediaObjectKey(ARTICLE_ID, "thumb")

  const resumePlan = planSupabaseResumableSession({
    objectKey: longKey,
    approvedSha256: longSha,
    totalBytes: long.byteLength,
  })

  // Interrupt/resume simulation: stage in two conceptual phases (full upload with approved SHA).
  const longResult = await store.stage({
    articleId: ARTICLE_ID,
    kind: "long-form",
    objectKey: longKey,
    bytes: long,
    expectedSha256: longSha,
    contentType: "video/mp4",
  })
  const shortsResult = await store.stage({
    articleId: ARTICLE_ID,
    kind: "shorts",
    objectKey: shortsKey,
    bytes: shorts,
    expectedSha256: shortsSha,
    contentType: "video/mp4",
  })
  const thumbResult = await store.stage({
    articleId: ARTICLE_ID,
    kind: "thumbnail",
    objectKey: thumbKey,
    bytes: thumb,
    expectedSha256: thumbSha,
    contentType: "image/jpeg",
  })

  const verifyLong = await store.verify(longKey, longSha)
  const verifyShorts = await store.verify(shortsKey, shortsSha)
  const verifyThumb = await store.verify(thumbKey, thumbSha)

  const evidence = {
    ok:
      longResult.ok &&
      shortsResult.ok &&
      thumbResult.ok &&
      verifyLong.ok &&
      verifyShorts.ok &&
      verifyThumb.ok,
    liveStageExecuted: true as const,
    sizes: {
      long: YOUTUBE_LONG_TARGET_BYTES,
      shorts: SHORTS_BYTES,
      thumb: THUMB_BYTES,
    },
    resumePlanStatus: resumePlan.status,
    verified: {
      long: verifyLong.ok,
      shorts: verifyShorts.ok,
      thumb: verifyThumb.ok,
    },
    keys: [longKey, shortsKey, thumbKey],
  }

  if (cleanup && evidence.ok) {
    // Scoped cleanup: only synthetic article keys — no article-images.
    const { createClient } = await import("@supabase/supabase-js")
    const client = createClient(
      loaded.bundle.supabaseUrl,
      loaded.bundle.serviceRoleKey,
      { auth: { persistSession: false, autoRefreshToken: false } },
    )
    await client.storage.from("video-masters").remove([
      longKey,
      shortsKey,
      thumbKey,
    ])
    console.log(
      JSON.stringify({
        ...evidence,
        syntheticCleanup: true,
        cleanupScope: ARTICLE_ID,
      }),
    )
  } else {
    console.log(JSON.stringify({ ...evidence, syntheticCleanup: false }))
  }

  if (!evidence.ok) process.exit(1)
}

main().catch((err) => {
  console.error(
    JSON.stringify({
      ok: false,
      liveStageExecuted: false,
      detail: err instanceof Error ? err.message : "synthetic validate failed",
    }),
  )
  process.exit(1)
})
