/**
 * Staging worker for the dedicated Preview fixture. Holds staging credentials only.
 * Usage: tsx ops/ev-r11/preview-stage-fixture.ts preview <media.mp4|parts-directory>
 *        tsx ops/ev-r11/preview-stage-fixture.ts preview --already-staged
 */

import { readdir, readFile, stat } from "node:fs/promises"
import path from "node:path"
import { checkR2Credential, R11_SECRET_NAMES as n, type R2Credential } from "../../lib/youtube/ev-r11/credentials"
import { R11_PREVIEW_BUCKET, R11_R2_ENDPOINT } from "../../lib/youtube/ev-r11/evidence"
import { R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"
import { R11_PREVIEW_FIXTURE_BYTES, R11_PREVIEW_FIXTURE_OBJECT_KEY, R11_PREVIEW_FIXTURE_SHA256, sha256Of } from "../../lib/youtube/ev-r11/integrity"
import { createR2StagingWriter } from "../../lib/youtube/ev-r11/r2-storage"

async function loadFixture(source: string): Promise<Buffer> {
  const info = await stat(source).catch(() => {
    throw new Error("fixture_source_missing")
  })
  let files = [source]
  if (info.isDirectory()) {
    const parts = (await readdir(source)).filter((f) => /^dedicated-preview-long\.mp4\.part-\d\d$/.test(f)).sort()
    if (!parts.length || parts.some((f, i) => !f.endsWith(String(i).padStart(2, "0")))) throw new Error("fixture_parts_incomplete")
    files = parts.map((f) => path.join(source, f))
  }
  let total = 0
  for (const f of files) total += (await stat(f)).size
  if (total !== R11_PREVIEW_FIXTURE_BYTES) throw new Error("byte_length_mismatch")
  const bytes = Buffer.concat(await Promise.all(files.map((f) => readFile(f))))
  if (sha256Of(bytes) !== R11_PREVIEW_FIXTURE_SHA256) throw new Error("sha256_mismatch")
  return bytes
}

async function main() {
  const [environment, source] = process.argv.slice(2)
  if (process.argv.length !== 4 || environment !== "preview") throw new Error("usage")
  if (R11_LIVE_ACTIVATION.preview !== false || R11_LIVE_ACTIVATION.production !== false) throw new Error("activation_must_remain_disabled")
  if ([n.readAccessKeyId, n.readSecretAccessKey, n.databaseUrl, n.oauthClient, n.oauthToken].some((name) => process.env[name])) {
    throw new Error("executor_credential_in_staging")
  }
  const credential: R2Credential = {
    role: "staging-write",
    bucket: R11_PREVIEW_BUCKET,
    accessKeyId: process.env[n.stagingAccessKeyId] ?? "",
    secretAccessKey: process.env[n.stagingSecretAccessKey] ?? "",
    expiresAt: process.env[n.stagingExpiresAt] ?? "",
  }
  const failure = checkR2Credential(credential, { role: "staging-write", bucket: R11_PREVIEW_BUCKET }, Date.now())
  if (failure) throw new Error(failure)
  // Recompute the digest before any contact with storage.
  const bytes = source === "--already-staged" ? null : await loadFixture(source)
  const only = `${R11_R2_ENDPOINT}/${R11_PREVIEW_BUCKET}/${R11_PREVIEW_FIXTURE_OBJECT_KEY}`
  const writer = createR2StagingWriter({
    environment: "preview",
    credential,
    request: async (input, init) => {
      if (input !== only || init?.redirect !== "error" || !["HEAD", "GET", "PUT"].includes(init.method ?? "")) throw new Error("network_policy")
      if (bytes === null && init.method === "PUT") throw new Error("network_policy")
      return fetch(input, init)
    },
  })
  const { head, reused } = await writer.ensurePreviewFixture(bytes && (async () => bytes))
  console.log(JSON.stringify({ bucket: R11_PREVIEW_BUCKET, objectKey: head.objectKey, sha256: head.sha256, byteLength: head.byteLength, reused, publication: "prohibited" }))
}

main().catch((error: unknown) => {
  const message = error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : "staging_error"
  console.error(JSON.stringify({ hold: message }))
  process.exitCode = 1
})
