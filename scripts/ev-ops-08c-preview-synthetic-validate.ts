/**
 * Synthetic Preview storage validation (EV-OPS-08C M5 / R1).
 *
 * Long 122479306 / Shorts 5788664 / tiny thumb — requires EV_PREVIEW_* +
 * PREVIEW_VIDEO_MASTERS_STAGING=1 + existing video-masters bucket.
 * Fail closed without credentials. Cleanup only synthetic keys for this run.
 * Never prints secrets.
 *
 * R1: immutable fingerprint keys, unique test-run id, genuine TUS for long.
 */

import { createHash } from "node:crypto"
import {
  buildImmutableMediaObjectKey,
  filterCleanupKeysForTestRun,
  newSyntheticTestRunId,
} from "../lib/youtube/cloud-staging/immutable-media-keys"
import {
  isPreviewVideoMastersStagingArmed,
  runControlledPreviewPreflight,
} from "../lib/youtube/cloud-staging/controlled-preview-preflight"
import { loadEvPreviewCredentials } from "../lib/youtube/cloud-staging/preview-credentials"
import { createSupabaseVideoMastersStore } from "../lib/youtube/cloud-staging/supabase-video-masters-store"
import { YOUTUBE_LONG_TARGET_BYTES } from "../lib/youtube/cloud-staging/storage-limits"
import { planSupabaseResumableSession } from "../lib/youtube/cloud-staging/supabase-video-masters-store"
import { MemoryUploadUrlStore } from "../lib/youtube/cloud-staging/tus-resumable-upload"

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
  const testRunId = newSyntheticTestRunId()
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

  const tusUrlStore = new MemoryUploadUrlStore()
  const store = createSupabaseVideoMastersStore({
    supabaseUrl: loaded.bundle.supabaseUrl,
    serviceRoleKey: loaded.bundle.serviceRoleKey,
    tusUrlStore,
    // Long exceeds 6 MiB → genuine TUS path.
    forceTus: false,
  })

  const long = deterministicBytes("long", YOUTUBE_LONG_TARGET_BYTES)
  const shorts = deterministicBytes("shorts", SHORTS_BYTES)
  const thumb = deterministicBytes("thumb", THUMB_BYTES)
  const longSha = createHash("sha256").update(long).digest("hex")
  const shortsSha = createHash("sha256").update(shorts).digest("hex")
  const thumbSha = createHash("sha256").update(thumb).digest("hex")

  const longKey = buildImmutableMediaObjectKey({
    articleId: ARTICLE_ID,
    kind: "long-form",
    approvedSha256: longSha,
    contentType: "video/mp4",
    testRunId,
  })
  const shortsKey = buildImmutableMediaObjectKey({
    articleId: ARTICLE_ID,
    kind: "shorts",
    approvedSha256: shortsSha,
    contentType: "video/mp4",
    testRunId,
  })
  const thumbKey = buildImmutableMediaObjectKey({
    articleId: ARTICLE_ID,
    kind: "thumbnail",
    approvedSha256: thumbSha,
    contentType: "image/jpeg",
    testRunId,
  })
  if (!longKey.ok || !shortsKey.ok || !thumbKey.ok) {
    console.error(
      JSON.stringify({
        ok: false,
        code: "invalid_object_key",
        liveStageExecuted: false,
      }),
    )
    process.exit(1)
  }

  const resumePlan = planSupabaseResumableSession({
    objectKey: longKey.objectKey,
    approvedSha256: longSha,
    totalBytes: long.byteLength,
  })

  const longResult = await store.stageImmutable({
    articleId: ARTICLE_ID,
    kind: "long-form",
    objectKey: longKey.objectKey,
    bytes: long,
    expectedSha256: longSha,
    contentType: "video/mp4",
    testRunId,
    preferImmutableKey: true,
  })
  const shortsResult = await store.stageImmutable({
    articleId: ARTICLE_ID,
    kind: "shorts",
    objectKey: shortsKey.objectKey,
    bytes: shorts,
    expectedSha256: shortsSha,
    contentType: "video/mp4",
    testRunId,
    preferImmutableKey: true,
  })
  const thumbResult = await store.stageImmutable({
    articleId: ARTICLE_ID,
    kind: "thumbnail",
    objectKey: thumbKey.objectKey,
    bytes: thumb,
    expectedSha256: thumbSha,
    contentType: "image/jpeg",
    testRunId,
    preferImmutableKey: true,
  })

  const verifyLong = await store.verify(longKey.objectKey, longSha)
  const verifyShorts = await store.verify(shortsKey.objectKey, shortsSha)
  const verifyThumb = await store.verify(thumbKey.objectKey, thumbSha)

  const keys = [longKey.objectKey, shortsKey.objectKey, thumbKey.objectKey]
  const evidence = {
    ok:
      longResult.ok &&
      shortsResult.ok &&
      thumbResult.ok &&
      verifyLong.ok &&
      verifyShorts.ok &&
      verifyThumb.ok,
    liveStageExecuted: true as const,
    testRunId,
    protocol: "tus" as const,
    sizes: {
      long: YOUTUBE_LONG_TARGET_BYTES,
      shorts: SHORTS_BYTES,
      thumb: THUMB_BYTES,
    },
    resumePlanStatus: resumePlan.status,
    longResumed:
      longResult.ok && "resumed" in longResult ? Boolean(longResult.resumed) : false,
    longResumedFromOffset:
      longResult.ok && "resumedFromOffset" in longResult
        ? longResult.resumedFromOffset ?? 0
        : 0,
    verified: {
      long: verifyLong.ok,
      shorts: verifyShorts.ok,
      thumb: verifyThumb.ok,
    },
    keys,
  }

  if (cleanup && evidence.ok) {
    const owned = filterCleanupKeysForTestRun({
      candidates: keys,
      articleId: ARTICLE_ID,
      testRunId,
    })
    await store.removeOwnedKeys(owned)
    console.log(
      JSON.stringify({
        ...evidence,
        syntheticCleanup: true,
        cleanupScope: { articleId: ARTICLE_ID, testRunId },
        cleanedKeys: owned,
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
