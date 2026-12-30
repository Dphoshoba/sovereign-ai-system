/**
 * Manually dispatched staging of the Preview fixture from the isolated
 * GitHub environment ev-r11-youtube-staging. It holds staging credentials only
 * and contacts only the Preview bucket.
 */

import { checkR2Credential, R11_SECRET_NAMES as N, trimPastedR2Value, type R2Credential } from "./credentials"
import { R11_PREVIEW_BUCKET, R11_R2_ENDPOINT } from "./evidence"
import { inspectEnvironment, R11_DIRECTOR_ID, R11_DIRECTOR_LOGIN, R11_GITHUB_REPOSITORY, requireDirectorApproval, type GitHubGet } from "./github-environment"
import { R11_LIVE_ACTIVATION } from "./host"
import { R11_PREVIEW_FIXTURE_OBJECT_KEY } from "./integrity"
import { createR2StagingWriter } from "./r2-storage"
import { EMPTY_SHA256, signRequest } from "./sigv4"

export const R11_STAGING_ENVIRONMENT = "ev-r11-youtube-staging"
export const R11_STAGING_BRANCH = "cursor/ev-r11-preview-staging-19ea"
export const R11_STAGING_WORKFLOW = ".github/workflows/ev-r11-preview-staging.yml"
export const R11_STAGING_DEADLINE = Date.parse("2027-01-04T00:00:00.000Z")
export const R11_STAGING_MAX_RUN = 4
/** A one-day token, with allowance for a date-only expiry display. */
export const R11_STAGING_MAX_TTL_MS = 48 * 3_600_000
export const R11_STAGING_MIN_TTL_MS = 30 * 60_000
export const R11_TRANSFER_WAIT_MS = 20 * 60_000

type Env = Record<string, string | undefined>

export const R11_STAGING_FORBIDDEN = [N.readAccessKeyId, N.readSecretAccessKey, N.readExpiresAt, N.databaseUrl, N.oauthClient, N.oauthToken, "EV_R11_OPERATOR_DATABASE_URL", "DATABASE_URL", "EV_PREVIEW_DATABASE_URL", "EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SERVICE_ROLE_KEY"]

export function checkStagingGate(env: Env, now: number): string | null {
  if (R11_LIVE_ACTIVATION.preview !== false || R11_LIVE_ACTIVATION.production !== false) return "activation_must_remain_disabled"
  if (env.VERCEL || env.VERCEL_ENV || env.GITHUB_ACTIONS !== "true" || env.GITHUB_REPOSITORY !== R11_GITHUB_REPOSITORY) return "host_rejected"
  if (env.GITHUB_REF !== `refs/heads/${R11_STAGING_BRANCH}`) return "host_rejected"
  if (env.GITHUB_EVENT_NAME !== "workflow_dispatch") return "event_rejected"
  if (env.GITHUB_RUN_ATTEMPT !== "1") return "rerun_rejected"
  const run = Number(env.GITHUB_RUN_NUMBER)
  if (!/^\d+$/.test(env.GITHUB_RUN_NUMBER ?? "") || run < 1 || run > R11_STAGING_MAX_RUN) return "run_budget_exhausted"
  if (!(now < R11_STAGING_DEADLINE)) return "staging_window_closed"
  if (env.GITHUB_ACTOR !== R11_DIRECTOR_LOGIN || env.GITHUB_ACTOR_ID !== String(R11_DIRECTOR_ID) || env.GITHUB_TRIGGERING_ACTOR !== R11_DIRECTOR_LOGIN) return "actor_rejected"
  if (!/^[a-f0-9]{40}$/.test(env.GITHUB_SHA ?? "") || env.EV_R11_REVIEWED_REVISION !== env.GITHUB_SHA) return "revision_mismatch"
  if (R11_STAGING_FORBIDDEN.some((name) => env[name]) || env.EV_R11_FOREIGN_PRESENT === "true") return "foreign_credential_in_staging"
  if (env.EV_R11_FOREIGN_PRESENT !== "false") return "foreign_presence_unchecked"
  return null
}

export async function stagingPreflight(env: Env, github: GitHubGet, now: number): Promise<void> {
  const gate = checkStagingGate(env, now)
  if (gate) throw new Error(gate)
  await inspectEnvironment(github, R11_STAGING_ENVIRONMENT, R11_STAGING_BRANCH, true)
}

export function stagingCredential(env: Env, now: number): R2Credential {
  const raw = env[N.stagingExpiresAt] ?? ""
  const credential: R2Credential = { role: "staging-write", bucket: R11_PREVIEW_BUCKET, accessKeyId: trimPastedR2Value(env[N.stagingAccessKeyId] ?? "", "id"), secretAccessKey: trimPastedR2Value(env[N.stagingSecretAccessKey] ?? "", "secret"), expiresAt: raw }
  if (!credential.accessKeyId || !credential.secretAccessKey) throw new Error("credential_missing")
  if (!raw) throw new Error("expiry_missing")
  const at = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(raw) ? Date.parse(raw) : NaN
  if (!Number.isFinite(at) || new Date(at).toISOString() !== raw.replace("Z", ".000Z")) throw new Error("expiry_malformed")
  const failure = checkR2Credential(credential, { role: "staging-write", bucket: R11_PREVIEW_BUCKET }, now)
  if (failure) throw new Error(failure)
  if (at - now > R11_STAGING_MAX_TTL_MS) throw new Error("expiry_too_distant")
  if (at - now < R11_STAGING_MIN_TTL_MS) throw new Error("expiry_too_near")
  // Cloudflare R2 issues a 32-hex Access Key ID and a 64-hex Secret Access Key.
  if (!/^[a-f0-9]{32}$/.test(credential.accessKeyId)) throw new Error("access_key_id_shape")
  if (credential.accessKeyId === new URL(R11_R2_ENDPOINT).hostname.split(".")[0]) throw new Error("access_key_id_is_account_id")
  if (!/^[a-f0-9]{64}$/.test(credential.secretAccessKey)) throw new Error("secret_access_key_shape")
  return credential
}

const S3_CODES = new Set(["Unauthorized", "AccessDenied", "SignatureDoesNotMatch", "ExpiredRequest", "ExpiredToken", "InvalidAccessKeyId", "NotEntitled", "RequestTimeTooSkewed", "InvalidArgument", "NoSuchBucket", "NoSuchKey", "BadDigest", "MissingContentLength", "IncompleteBody", "MetadataTooLarge", "ObjectLockedByBucketPolicy", "PreconditionFailed"])
const CAUSES: Record<string, string> = {
  Unauthorized: "key_unknown_expired_revoked_or_ip_blocked",
  InvalidAccessKeyId: "key_unknown_expired_revoked_or_ip_blocked",
  ExpiredToken: "key_unknown_expired_revoked_or_ip_blocked",
  SignatureDoesNotMatch: "secret_does_not_match_key",
  AccessDenied: "token_lacks_permission",
  ExpiredRequest: "request_clock_or_signature_age",
  RequestTimeTooSkewed: "request_clock_or_signature_age",
}

export type StagingDiagnostic = { method: string; status: number; s3_code: string; likely_cause: string; clock_skew_seconds: number | null }

async function s3Code(response: Response): Promise<string> {
  if (response.status < 400) {
    await response.body?.cancel().catch(() => undefined)
    return "none"
  }
  const code = /<Code>([A-Za-z]+)<\/Code>/.exec((await response.text().catch(() => "")).slice(0, 4096))?.[1]
  return !code ? "none" : S3_CODES.has(code) ? code : "unlisted"
}

export type StagingDeps = {
  request: typeof fetch
  github: GitHubGet
  receive: () => Promise<Uint8Array>
  tempRoot: string
  now: () => number
  sleep: (ms: number) => Promise<void>
  diagnose?: (diagnostic: StagingDiagnostic) => void
}

const BASE = `${R11_R2_ENDPOINT}/${R11_PREVIEW_BUCKET}`
export const R11_PROBE_PREFIX = "youtube-masters/r11-preview-write-probe-"
const PROBE_KEY = /^youtube-masters\/r11-preview-write-probe-[a-f0-9]{12}\/shorts\.mp4$/

/**
 * Delete leftover write-denial probe objects. Only exact probe keys holding the
 * single zero byte written by the verifier qualify. Anything unexpected under
 * the prefix stops cleanup before any deletion.
 */
export async function removeWriteProbes(credential: R2Credential, request: typeof fetch, now: () => number): Promise<number> {
  if (credential.role !== "staging-write" || credential.bucket !== R11_PREVIEW_BUCKET) throw new Error("operation_forbidden")
  const call = async (method: "GET" | "HEAD" | "DELETE", target: string, headers: Record<string, string> = {}) => {
    if (checkR2Credential(credential, { role: "staging-write", bucket: R11_PREVIEW_BUCKET }, now())) throw new Error("credential_expired")
    const url = `${BASE}${target}`
    const signed = signRequest({ method, url: new URL(url), headers, payloadHash: EMPTY_SHA256, credentials: credential, region: "auto", now: now() })
    return request(url, { method, headers: { ...signed, "accept-encoding": "identity" }, redirect: "error", credentials: "omit", signal: AbortSignal.timeout(15_000) })
  }
  const listed = await call("GET", `?list-type=2&max-keys=3&prefix=${encodeURIComponent(R11_PROBE_PREFIX)}`)
  const xml = await listed.text()
  if (listed.status !== 200 || !xml.includes(`<Name>${R11_PREVIEW_BUCKET}</Name>`) || !xml.includes("<IsTruncated>false</IsTruncated>")) throw new Error("probe_listing_failed")
  const entries = [...xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)].map((m) => ({ key: /<Key>([^<]*)<\/Key>/.exec(m[1])?.[1] ?? "", size: /<Size>([^<]*)<\/Size>/.exec(m[1])?.[1] }))
  if (entries.length > 2 || entries.some((e) => !PROBE_KEY.test(e.key) || e.size !== "1")) throw new Error("probe_unexpected_object")
  for (const { key } of entries) {
    const head = await call("HEAD", `/${key}`)
    const h = head.headers
    if (head.status !== 200 || h.get("content-length") !== "1" || h.get("content-type") !== "application/octet-stream" || [...h.keys()].some((k) => k.startsWith("x-amz-meta-"))) throw new Error("probe_unexpected_object")
    const body = await call("GET", `/${key}`, { range: "bytes=0-1" })
    const bytes = body.status === 200 || body.status === 206 ? new Uint8Array(await body.arrayBuffer()) : null
    if (bytes?.length !== 1 || bytes[0] !== 0) throw new Error("probe_unexpected_object")
  }
  for (const { key } of entries) {
    if (!PROBE_KEY.test(key)) throw new Error("probe_unexpected_object")
    const gone = await call("DELETE", `/${key}`)
    if (gone.status !== 204 && gone.status !== 200) throw new Error("probe_delete_failed")
    if ((await call("HEAD", `/${key}`)).status !== 404) throw new Error("probe_delete_unconfirmed")
  }
  return entries.length
}

export async function runStaging(env: Env, deps: StagingDeps) {
  await stagingPreflight(env, deps.github, deps.now())
  await requireDirectorApproval(deps.github, env.GITHUB_RUN_ID ?? "", R11_STAGING_ENVIRONMENT)
  const credential = stagingCredential(env, deps.now())
  const only = `${BASE}/${R11_PREVIEW_FIXTURE_OBJECT_KEY}`
  let transferFailure: string | null = null
  let last: { method: string; status: number; code: string; date: string | null } | null = null
  const writer = createR2StagingWriter({
    environment: "preview", credential, now: deps.now, sleep: deps.sleep, tempRoot: deps.tempRoot, runtimeEnv: env,
    request: async (input, init) => {
      if (input !== only || init?.redirect !== "error" || !["HEAD", "GET", "PUT"].includes(init.method ?? "")) throw new Error("network_policy")
      if (deps.now() >= R11_STAGING_DEADLINE) throw new Error("staging_window_closed")
      const response = await deps.request(input, init)
      if (deps.diagnose) {
        const method = init.method ?? ""
        const failed = response.status >= 400 && method !== "HEAD"
        last = { method, status: response.status, code: failed ? await s3Code(response.clone()) : "none", date: response.headers.get("date") }
      }
      return response
    },
  })
  const report = async () => {
    const seen = last as { method: string; status: number; code: string; date: string | null } | null
    if (!deps.diagnose || !seen || transferFailure) return
    let code = seen.code
    // A HEAD response has no body, so one GET on the same key supplies the S3 error code.
    if (seen.method === "HEAD" && seen.status >= 400 && !checkR2Credential(credential, { role: "staging-write", bucket: R11_PREVIEW_BUCKET }, deps.now())) {
      try {
        const signed = signRequest({ method: "GET", url: new URL(only), payloadHash: EMPTY_SHA256, credentials: credential, region: "auto", now: deps.now() })
        code = await s3Code(await deps.request(only, { method: "GET", headers: { ...signed, "accept-encoding": "identity" }, redirect: "error", credentials: "omit", signal: AbortSignal.timeout(15_000) }))
      } catch {
        code = "unavailable"
      }
    }
    const served = Date.parse(seen.date ?? "")
    deps.diagnose({ method: seen.method, status: seen.status, s3_code: code, likely_cause: CAUSES[code] ?? "unclassified", clock_skew_seconds: Number.isFinite(served) ? Math.round((deps.now() - served) / 1000) : null })
  }
  const { head, reused } = await writer
    .ensurePreviewFixture(async () => {
      try {
        return await deps.receive()
      } catch (error) {
        transferFailure = error instanceof Error ? error.message : "transfer_error"
        throw error
      }
    })
    .catch(async (error) => {
      await report()
      throw transferFailure ? new Error(transferFailure) : error
    })
  // Cleanup follows a verified fixture. Its failure is reported without undoing staging.
  let cleanup: { removed: number } | { failed: string }
  try {
    cleanup = { removed: await removeWriteProbes(credential, deps.request, deps.now) }
  } catch (error) {
    cleanup = { failed: error instanceof Error && /^[a-z_]{1,64}$/.test(error.message) ? error.message : "probe_cleanup_error" }
  }
  return { bucket: R11_PREVIEW_BUCKET, objectKey: head.objectKey, sha256: head.sha256, byteLength: head.byteLength, reused, publication: "prohibited", probeCleanup: cleanup }
}
