/**
 * Staging worker entry point. Uploads one approved master straight to private R2.
 * Usage: tsx ops/ev-r11/stage-media.ts <preview|production> <baseline.json> <media.mp4>
 */

import { readFile, stat } from "node:fs/promises"
import { R11_SECRET_NAMES, resolveBinding } from "../../lib/youtube/ev-r11/credentials"
import { R11_R2_ENDPOINT } from "../../lib/youtube/ev-r11/evidence"
import { allowlistedRequest, R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"
import { validateApprovedBaseline } from "../../lib/youtube/ev-r11/integrity"
import { createR2StagingWriter } from "../../lib/youtube/ev-r11/r2-storage"

async function main() {
  const [environment, baselinePath, mediaPath] = process.argv.slice(2)
  if (process.argv.length !== 5 || (environment !== "preview" && environment !== "production")) throw new Error("usage")
  if (R11_LIVE_ACTIVATION[environment] !== true) throw new Error("activation_on_hold")
  const binding = resolveBinding(environment)
  const valid = validateApprovedBaseline(JSON.parse(await readFile(baselinePath, "utf8")))
  if (!valid.ok) throw new Error(valid.code)
  if ((await stat(mediaPath)).size !== valid.baseline.byteLength) throw new Error("byte_length_mismatch")
  const n = R11_SECRET_NAMES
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
  const { head, reused } = await writer.stageVerified(valid.baseline, await readFile(mediaPath))
  console.log(JSON.stringify({ objectKey: head.objectKey, sha256: head.sha256, byteLength: head.byteLength, reused }))
}

main().catch((error: unknown) => {
  const message = error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : "staging_error"
  console.error(JSON.stringify({ hold: message }))
  process.exitCode = 1
})
