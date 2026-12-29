/**
 * Stage the dedicated Preview fixture with staging credentials only.
 * This path does not publish and refuses Production.
 */

import { createHash } from "node:crypto"
import { readFile, stat } from "node:fs/promises"
import { R11_SECRET_NAMES, resolveBinding } from "../../lib/youtube/ev-r11/credentials"
import { R11_R2_ENDPOINT } from "../../lib/youtube/ev-r11/evidence"
import { allowlistedRequest, R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"
import {
  R11_PREVIEW_FIXTURE_BYTES,
  R11_PREVIEW_FIXTURE_OBJECT_KEY,
  R11_PREVIEW_FIXTURE_SHA256,
} from "../../lib/youtube/ev-r11/integrity"
import { createR2StagingWriter } from "../../lib/youtube/ev-r11/r2-storage"

async function main() {
  const [environment, mediaPath] = process.argv.slice(2)
  if (process.argv.length !== 4 || environment !== "preview") throw new Error("usage")
  if (R11_LIVE_ACTIVATION.preview !== false || R11_LIVE_ACTIVATION.production !== false) {
    throw new Error("activation_must_remain_disabled")
  }
  const binding = resolveBinding(environment)
  if ((await stat(mediaPath)).size !== R11_PREVIEW_FIXTURE_BYTES) throw new Error("byte_length_mismatch")
  const bytes = await readFile(mediaPath)
  const digest = createHash("sha256").update(bytes).digest("hex")
  if (digest !== R11_PREVIEW_FIXTURE_SHA256) throw new Error("sha256_mismatch")
  const n = R11_SECRET_NAMES
  if (process.env[n.readAccessKeyId] || process.env[n.readSecretAccessKey]) {
    throw new Error("executor_credential_in_staging")
  }
  const writer = createR2StagingWriter({
    environment,
    credential: {
      role: "staging-write",
      bucket: binding.bucket,
      accessKeyId: process.env[n.stagingAccessKeyId] ?? "",
      secretAccessKey: process.env[n.stagingSecretAccessKey] ?? "",
      expiresAt: process.env[n.stagingExpiresAt] ?? "",
    },
    request: allowlistedRequest([R11_R2_ENDPOINT], fetch),
  })
  const { head, reused } = await writer.stagePreviewFixture(bytes)
  console.log(
    JSON.stringify({
      classification: "VERIFIED",
      objectKey: head.objectKey,
      expectedKey: R11_PREVIEW_FIXTURE_OBJECT_KEY,
      sha256: head.sha256,
      byteLength: head.byteLength,
      reused,
      publication: "prohibited",
    }),
  )
}

main().catch((error: unknown) => {
  const message = error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : "staging_error"
  console.error(JSON.stringify({ hold: message }))
  process.exitCode = 1
})
