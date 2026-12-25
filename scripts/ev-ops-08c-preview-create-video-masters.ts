/**
 * Create private Preview video-masters bucket (EV-OPS-08C M3).
 *
 * Requires EV_PREVIEW_SUPABASE_URL + EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY.
 * Fail closed on Production. Dry-run default; --apply to create.
 * Never prints secret values. Does not modify article-images.
 */

import { createClient } from "@supabase/supabase-js"
import { runControlledPreviewPreflight } from "../lib/youtube/cloud-staging/controlled-preview-preflight"
import { loadEvPreviewCredentials } from "../lib/youtube/cloud-staging/preview-credentials"
import {
  APPROVED_PREVIEW_PROJECT_REF,
  PRODUCTION_SUPABASE_PROJECT_REF,
} from "../lib/youtube/cloud-staging/preview-isolation"
import {
  VIDEO_MASTERS_ALLOWED_MIME_TYPES,
  VIDEO_MASTERS_BUCKET_NAME,
  buildVideoMastersBucketConfig,
} from "../lib/youtube/cloud-staging/video-masters-bucket"
import { DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES } from "../lib/youtube/cloud-staging/director-infra-evidence"

async function main() {
  const apply = process.argv.includes("--apply")
  const preflight = runControlledPreviewPreflight({
    requireCredentials: true,
  })
  if (!preflight.ok) {
    console.error(
      JSON.stringify({
        ok: false,
        milestone: "M3",
        code: preflight.code,
        detail: preflight.detail,
        bind: "https://cursor.com/dashboard/apps/security/secrets",
        created: false,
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
        created: false,
      }),
    )
    process.exit(2)
  }
  if (loaded.bundle.supabaseUrl.includes(PRODUCTION_SUPABASE_PROJECT_REF)) {
    console.error(
      JSON.stringify({
        ok: false,
        code: "production_forbidden",
        created: false,
      }),
    )
    process.exit(3)
  }

  const cfg = buildVideoMastersBucketConfig()
  if (!apply) {
    console.log(
      JSON.stringify({
        ok: true,
        dryRun: true,
        created: false,
        target: APPROVED_PREVIEW_PROJECT_REF,
        bucket: VIDEO_MASTERS_BUCKET_NAME,
        public: false,
        fileSizeLimitBytes: DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
        allowedMimeTypes: VIDEO_MASTERS_ALLOWED_MIME_TYPES,
        doNotTouch: "article-images",
        detail: "Pass --apply to create private bucket on Preview only.",
        instructions: cfg.creationInstructions,
      }),
    )
    return
  }

  const client = createClient(
    loaded.bundle.supabaseUrl,
    loaded.bundle.serviceRoleKey,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )

  const { data: existing, error: listErr } = await client.storage.listBuckets()
  if (listErr) {
    console.error(
      JSON.stringify({
        ok: false,
        created: false,
        detail: listErr.message,
      }),
    )
    process.exit(1)
  }
  const already = (existing || []).some(
    (b) => b.name === VIDEO_MASTERS_BUCKET_NAME,
  )
  if (already) {
    console.log(
      JSON.stringify({
        ok: true,
        created: false,
        alreadyExists: true,
        bucket: VIDEO_MASTERS_BUCKET_NAME,
        public: false,
      }),
    )
    return
  }

  const { error } = await client.storage.createBucket(VIDEO_MASTERS_BUCKET_NAME, {
    public: false,
    fileSizeLimit: DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
    allowedMimeTypes: [...VIDEO_MASTERS_ALLOWED_MIME_TYPES],
  })
  if (error) {
    console.error(
      JSON.stringify({ ok: false, created: false, detail: error.message }),
    )
    process.exit(1)
  }

  console.log(
    JSON.stringify({
      ok: true,
      created: true,
      bucket: VIDEO_MASTERS_BUCKET_NAME,
      public: false,
      fileSizeLimitBytes: DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
      articleImagesUntouched: true,
      spendAud: 0,
    }),
  )
}

main().catch((err) => {
  console.error(
    JSON.stringify({
      ok: false,
      created: false,
      detail: err instanceof Error ? err.message : "bucket create failed",
    }),
  )
  process.exit(1)
})
