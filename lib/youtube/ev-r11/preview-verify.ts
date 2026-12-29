/**
 * Connected Preview verification for EV-R11.
 * Uses executor credentials only. Never enables live publication and never
 * calls a YouTube upload endpoint.
 */

import { readFile } from "node:fs/promises"
import { X509Certificate } from "node:crypto"
import path from "node:path"
import { Client } from "pg"
import { SUPABASE_ROOT_CA_FINGERPRINT } from "../../../src/lib/preview-postgres"
import {
  checkR2Credential,
  loadExecutorSecrets,
  R11_BINDINGS,
  R11_SECRET_NAMES,
  type R2Credential,
} from "./credentials"
import { assertExecutorDatabase } from "./database-guard"
import { R11_PREVIEW_BUCKET, R11_R2_ENDPOINT } from "./evidence"
import { allowlistedRequest, R11_LIVE_ACTIVATION } from "./host"
import {
  R11_PREVIEW_FIXTURE_BYTES,
  R11_PREVIEW_FIXTURE_OBJECT_KEY,
  R11_PREVIEW_FIXTURE_SHA256,
} from "./integrity"
import { createR2ExecutorReader, R2Error } from "./r2-storage"
import { refuseLiveUpload, verifyReadonlyYouTube } from "./readonly-youtube"
import { createHash } from "node:crypto"
import { signRequest } from "./sigv4"

export type PreviewCheck = {
  id: string
  classification: "VERIFIED" | "SIMULATED" | "BLOCKED" | "NOT TESTED"
  detail: string
}

export type PreviewVerifyReport = {
  environment: "preview"
  ok: boolean
  checks: PreviewCheck[]
}

const WRITE_PROBE_KEY = "youtube-masters/r11-preview-write-probe/long.mp4"

function hold(id: string, detail: string): PreviewCheck {
  return { id, classification: "BLOCKED", detail }
}

async function probeExecutorWriteDenied(credential: R2Credential, request: typeof fetch): Promise<PreviewCheck> {
  const url = new URL(`${R11_R2_ENDPOINT}/${R11_PREVIEW_BUCKET}/${WRITE_PROBE_KEY}`)
  const body = new Uint8Array([0])
  const signed = signRequest({
    method: "PUT",
    url,
    headers: {
      "content-type": "video/mp4",
      "if-none-match": "*",
      "content-length": "1",
    },
    payloadHash: createHash("sha256").update(body).digest("hex"),
    credentials: credential,
    region: "auto",
    now: Date.now(),
  })
  const response = await request(url.href, {
    method: "PUT",
    headers: { ...signed, "accept-encoding": "identity" },
    body,
    redirect: "error",
    credentials: "omit",
    signal: AbortSignal.timeout(20_000),
  })
  await response.body?.cancel().catch(() => undefined)
  if (response.status === 401 || response.status === 403) {
    return { id: "r2_executor_write_denied", classification: "VERIFIED", detail: `http_${response.status}` }
  }
  return {
    id: "r2_executor_write_denied",
    classification: "BLOCKED",
    detail: `unexpected_http_${response.status}`,
  }
}

export async function runPreviewVerification(
  env: Record<string, string | undefined>,
  cwd = process.cwd(),
): Promise<PreviewVerifyReport> {
  const checks: PreviewCheck[] = []
  if (R11_LIVE_ACTIVATION.preview !== false || R11_LIVE_ACTIVATION.production !== false) {
    return { environment: "preview", ok: false, checks: [hold("activation", "activation_must_remain_disabled")] }
  }
  checks.push({ id: "activation_disabled", classification: "VERIFIED", detail: "preview_and_production_false" })

  const names = R11_SECRET_NAMES
  if (env[names.stagingAccessKeyId] || env[names.stagingSecretAccessKey] || env[names.stagingExpiresAt]) {
    return { environment: "preview", ok: false, checks: [...checks, hold("staging_absent", "staging_credential_in_executor")] }
  }
  checks.push({ id: "staging_absent", classification: "VERIFIED", detail: "staging_names_absent" })

  let secrets
  try {
    secrets = loadExecutorSecrets(env, "preview")
  } catch (error) {
    const code = error instanceof Error ? error.message : "credential_missing"
    return { environment: "preview", ok: false, checks: [...checks, hold("executor_secrets", code)] }
  }
  const r2Failure = checkR2Credential(secrets.r2, { role: "executor-read", bucket: R11_BINDINGS.preview.bucket }, Date.now())
  if (r2Failure) {
    return { environment: "preview", ok: false, checks: [...checks, hold("r2_credential", r2Failure)] }
  }
  checks.push({
    id: "r2_binding",
    classification: "VERIFIED",
    detail: `${secrets.binding.bucket} ${secrets.binding.endpoint}`,
  })
  checks.push({
    id: "r2_expiry",
    classification: "VERIFIED",
    detail: secrets.r2.expiresAt,
  })

  const reader = createR2ExecutorReader({
    environment: "preview",
    credential: secrets.r2,
    request: allowlistedRequest([R11_R2_ENDPOINT], fetch),
  })
  try {
    const head = await reader.head(R11_PREVIEW_FIXTURE_OBJECT_KEY)
    if (head.byteLength !== R11_PREVIEW_FIXTURE_BYTES || head.sha256 !== R11_PREVIEW_FIXTURE_SHA256) {
      checks.push(hold("r2_fixture_head", "metadata_mismatch"))
    } else {
      checks.push({ id: "r2_fixture_head", classification: "VERIFIED", detail: "size_and_digest_match" })
      const retrieved = await reader.retrievePreviewFixture()
      checks.push({
        id: "r2_fixture_get",
        classification: "VERIFIED",
        detail: `${retrieved.head.byteLength}:${retrieved.head.sha256}`,
      })
    }
  } catch (error) {
    const code = error instanceof R2Error ? error.code : "invalid_response"
    checks.push(hold("r2_fixture", code))
  }

  try {
    checks.push(await probeExecutorWriteDenied(secrets.r2, allowlistedRequest([R11_R2_ENDPOINT], fetch)))
  } catch {
    checks.push(hold("r2_executor_write_denied", "network"))
  }

  const ca = await readFile(path.join(cwd, "certs", "supabase-root-2021.crt"), "utf8")
  if (new X509Certificate(ca).fingerprint256.replace(/:/g, "") !== SUPABASE_ROOT_CA_FINGERPRINT) {
    checks.push(hold("database_tls", "database_ca_rejected"))
  } else {
    const db = new Client({
      ...secrets.database,
      ssl: { ca, rejectUnauthorized: true },
      connectionTimeoutMillis: 10_000,
      statement_timeout: 30_000,
      application_name: "ev-r11-preview-verify",
    })
    try {
      await db.connect()
      const ident = await db.query("select current_user as usr")
      if (ident.rows[0]?.usr !== "ev_r11_executor") throw new Error("database_role_rejected")
      await assertExecutorDatabase((sql, params) => db.query(sql, params))
      checks.push({ id: "database_executor", classification: "VERIFIED", detail: "ev_r11_executor_preview" })
    } catch (error) {
      const code = error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : "database_rejected"
      checks.push(hold("database_executor", code))
    } finally {
      await db.end().catch(() => undefined)
    }
  }

  try {
    const youtube = await verifyReadonlyYouTube(
      allowlistedRequest(["https://oauth2.googleapis.com", "https://www.googleapis.com"], fetch),
      secrets.oauth,
    )
    checks.push({
      id: "youtube_readonly",
      classification: "VERIFIED",
      detail: `${youtube.channelId} ${youtube.scope}`,
    })
  } catch (error) {
    const code = error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : "youtube_rejected"
    checks.push(hold("youtube_readonly", code))
  }

  checks.push({ id: "upload_long", ...refuseLiveUpload("long"), detail: "live_upload_not_called" })
  checks.push({ id: "upload_shorts", ...refuseLiveUpload("shorts"), detail: "live_upload_not_called" })
  checks.push({
    id: "production_bucket",
    classification: "NOT TESTED",
    detail: "production_bucket_not_contacted",
  })

  return {
    environment: "preview",
    ok: checks.every((check) => check.classification === "VERIFIED" || check.classification === "SIMULATED" || check.classification === "NOT TESTED"),
    checks,
  }
}
