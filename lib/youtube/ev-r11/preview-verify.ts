/**
 * Connected Preview verification for EV-R11.
 *
 * R2, database and YouTube are checked independently. This module never
 * enables live publication and never calls a YouTube upload endpoint.
 */

import { randomBytes, X509Certificate } from "node:crypto"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { Client } from "pg"
import { SUPABASE_ROOT_CA_FINGERPRINT } from "../../../src/lib/preview-postgres"
import { APPROVED_PREVIEW_PROJECT_REF, PRODUCTION_SUPABASE_PROJECT_REF } from "../cloud-staging/preview-isolation"
import type { Query } from "../cloud-executor/queue-pass"
import { checkR2Credential, parseDatabaseTarget, R11_DATABASE_ROLE, R11_SECRET_NAMES as N, trimPastedR2Value, type DatabaseTarget, type R2Credential } from "./credentials"
import { assertExecutorDatabase } from "./database-guard"
import { R11_PREVIEW_BUCKET, R11_PRODUCTION_BUCKET, R11_R2_ENDPOINT } from "./evidence"
import { githubGet, inspectEnvironment, type GitHubGet } from "./github-environment"
import { checkLiveGate, R11_LIVE_ACTIVATION } from "./host"
import { R11_PREVIEW_FIXTURE_OBJECT_KEY, sha256Of } from "./integrity"
import { databaseErrorCode, resolvePreviewDatabase, safeCode } from "./preview-database"
import { rehearseAdvisoryLock, rehearseDispatch, rehearseExecutorGrants } from "./preview-rehearsal"
import { createR2ExecutorReader } from "./r2-storage"
import { loadPreviewOAuth, ReadonlyYouTubeError, readonlyYouTubeRequest, verifyReadonlyYouTube, type Diagnostic } from "./readonly-youtube"
import { EMPTY_SHA256, signRequest, type SigV4Credentials } from "./sigv4"

export type Classification = "VERIFIED" | "SIMULATED" | "BLOCKED" | "NOT TESTED"
export type PreviewCheck = { id: string; classification: Classification; detail: string; probe?: true; info?: Diagnostic }
export type PreviewVerifyReport = { environment: "preview"; runId: string; ok: boolean; checks: PreviewCheck[] }

export const R11_PREVIEW_VERIFY_REF = "refs/heads/cursor/ev-r11-preview-verify-19ea"
/**
 * Connected verification stops at this time unless a reviewed change extends it.
 * This is the Director's conservative operational cutoff for the executor token.
 */
export const R11_PREVIEW_VERIFY_DEADLINE = Date.parse("2027-01-04T00:00:00.000Z")
export const R11_PREVIEW_VERIFY_MAX_RUN = 8
export const R11_PREVIEW_VERIFY_TIMEOUT_MS = 10 * 60_000
const PROBE_WINDOW_MS = 60_000

type Env = Record<string, string | undefined>

export function checkPreviewGate(env: Env, now: number): string | null {
  if (R11_LIVE_ACTIVATION.preview !== false || R11_LIVE_ACTIVATION.production !== false) return "activation_must_remain_disabled"
  if (env.VERCEL || env.VERCEL_ENV) return "host_rejected"
  if (env.GITHUB_ACTIONS !== "true" || env.GITHUB_REF !== R11_PREVIEW_VERIFY_REF || env.GITHUB_REPOSITORY !== "Dphoshoba/sovereign-ai-system") return "host_rejected"
  if (env.GITHUB_RUN_ATTEMPT !== "1") return "rerun_rejected"
  const run = Number(env.GITHUB_RUN_NUMBER)
  if (!/^\d+$/.test(env.GITHUB_RUN_NUMBER ?? "") || run < 1 || run > R11_PREVIEW_VERIFY_MAX_RUN) return "run_budget_exhausted"
  if (!(now < R11_PREVIEW_VERIFY_DEADLINE)) return "verification_window_closed"
  if (env.EV_R11_EXECUTOR_ENABLED && env.EV_R11_EXECUTOR_ENABLED !== "0") return "executor_enabled_refused"
  if (env[N.stagingAccessKeyId] || env[N.stagingSecretAccessKey] || env[N.stagingExpiresAt] || env.EV_R11_STAGING_PRESENT === "true") return "staging_credential_in_executor"
  if (env.EV_R11_STAGING_PRESENT !== "false") return "staging_presence_unchecked"
  return null
}

type Group = "pass" | "block" | "sim" | "skip"
class Recorder {
  constructor(readonly checks: PreviewCheck[], private readonly tag: { prefix?: string; probe?: true } = {}) {}
  private add(kind: Group, id: string, detail: string, info?: Diagnostic) {
    const classification = ({ pass: "VERIFIED", block: "BLOCKED", sim: "SIMULATED", skip: "NOT TESTED" } as const)[kind]
    this.checks.push({ id: (this.tag.prefix ?? "") + id, classification, detail, ...(this.tag.probe ? { probe: true as const } : {}), ...(info ? { info } : {}) })
  }
  pass = (id: string, detail: string, info?: Diagnostic) => this.add("pass", id, detail, info)
  block = (id: string, detail: string, info?: Diagnostic) => this.add("block", id, detail, info)
  sim = (id: string, detail: string, info?: Diagnostic) => this.add("sim", id, detail, info)
  skip = (id: string, detail: string, info?: Diagnostic) => this.add("skip", id, detail, info)
}

export type PreviewSession = { query: Query; tlsVerified: boolean; end: () => Promise<void> }

export type PreviewDeps = {
  request: typeof fetch
  github: GitHubGet
  connect: (target: DatabaseTarget, ca: string, name: string) => Promise<PreviewSession>
  loadCa: () => Promise<string>
  tempRoot: string
  now: () => number
  sleep: (ms: number) => Promise<void>
}

export async function loadPinnedCa(cwd: string): Promise<string> {
  const ca = await readFile(path.join(cwd, "certs", "supabase-root-2021.crt"), "utf8")
  if (new X509Certificate(ca).fingerprint256.replace(/:/g, "") !== SUPABASE_ROOT_CA_FINGERPRINT) throw new Error("database_ca_rejected")
  return ca
}

export function previewClientConfig(t: DatabaseTarget, ca: string, name: string) {
  return {
    host: t.host, port: 5432, database: t.database, user: t.user, password: t.password,
    ssl: { ca, rejectUnauthorized: true as const },
    connectionTimeoutMillis: 10_000, statement_timeout: 30_000, application_name: name,
  }
}

export function livePreviewDeps(env: Env, cwd = process.cwd()): PreviewDeps {
  return {
    request: (input, init) => fetch(input, init),
    github: githubGet((input, init) => fetch(input, init), env.EV_R11_GITHUB_TOKEN),
    loadCa: () => loadPinnedCa(cwd),
    connect: async (target, ca, name) => {
      const db = new Client(previewClientConfig(target, ca, name))
      db.on("error", () => undefined)
      try {
        await db.connect()
      } catch (error) {
        await db.end().catch(() => undefined)
        throw error
      }
      const stream = (db as unknown as { connection: { stream: { authorized?: boolean; encrypted?: boolean } } }).connection.stream
      return { query: (sql, params) => db.query(sql, params), tlsVerified: stream.encrypted === true && stream.authorized === true, end: () => db.end() }
    },
    tempRoot: env.RUNNER_TEMP ?? "",
    now: Date.now,
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  }
}

// ---------------------------------------------------------------- R2

const BASE = `${R11_R2_ENDPOINT}/${R11_PREVIEW_BUCKET}`
const S3_CODES = new Set(["AccessDenied", "InvalidAccessKeyId", "SignatureDoesNotMatch", "ExpiredToken", "Unauthorized", "NoSuchBucket", "NoSuchKey", "InvalidArgument", "RequestTimeTooSkewed", "TokenRefreshRequired"])

const shape = (value: string, standard: number) => [
  ...(value !== value.trim() ? ["surrounding_whitespace"] : []),
  ...(/\s/.test(value.trim()) ? ["internal_whitespace"] : []),
  ...(/^["']|["']$/.test(value.trim()) ? ["quoted"] : []),
  ...(/^[A-Z0-9_]{8,}=/.test(value) ? ["assignment_prefix"] : []),
  ...(value.trim().length < standard ? ["shorter_than_standard"] : value.trim().length > standard ? ["longer_than_standard"] : []),
]

function shapeInfo(c: SigV4Credentials): Diagnostic | undefined {
  const id = shape(c.accessKeyId, 32)
  const secret = shape(c.secretAccessKey, 64)
  return id.length || secret.length ? { access_key_id_shape: id, secret_access_key_shape: secret } : undefined
}

/** Strict ISO-8601 with a zone. Date.parse alone accepts strings such as "1". */
export function parseExpiry(raw: string): number {
  if (!/^\d{4}-\d\d-\d\d(T\d\d:\d\d(:\d\d(\.\d{1,6})?)?(Z|[+-]\d\d:?\d\d))?$/.test(raw)) return NaN
  return Date.parse(raw)
}

type Expiry = { state: "absent" } | { state: "valid"; at: number; source: string } | { state: "failed"; code: string; info: Diagnostic }

export function resolveExpiry(variable: string | undefined, secret: string | undefined, now: number): Expiry {
  if (!variable && !secret) return { state: "absent" }
  const source = variable && secret ? "variable_and_secret" : variable ? "variable" : "secret"
  const values = [variable, secret].filter((v): v is string => Boolean(v)).map(parseExpiry)
  if (values.some((v) => !Number.isFinite(v))) return { state: "failed", code: "expiry_malformed", info: { source } }
  if (values.some((v) => v !== values[0])) return { state: "failed", code: "expiry_conflict", info: { source } }
  if (values[0] <= now) return { state: "failed", code: "credential_expired", info: { source, expires_at: new Date(values[0]).toISOString() } }
  return { state: "valid", at: values[0], source }
}

/** Permit only the fixed Preview bucket and the probe operations. */
function boundedR2(request: typeof fetch, allowed: (method: string, url: string) => boolean): typeof fetch {
  return async (input, init) => {
    if (typeof input !== "string" || init?.redirect !== "error" || !allowed(init.method ?? "GET", input)) throw new Error("network_policy")
    return request(input, init)
  }
}

async function checkR2(env: Env, deps: PreviewDeps, out: Recorder): Promise<void> {
  const given = { accessKeyId: env[N.readAccessKeyId] ?? "", secretAccessKey: env[N.readSecretAccessKey] ?? "" }
  const credentials = { accessKeyId: trimPastedR2Value(given.accessKeyId, "id"), secretAccessKey: trimPastedR2Value(given.secretAccessKey, "secret") }
  const expiry = resolveExpiry(env[N.readExpiresAt], env[`${N.readExpiresAt}_SECRET`], deps.now())
  if (expiry.state === "absent") out.block("r2_expiry", "expiry_absent_in_variable_and_secret")
  else if (expiry.state === "failed") out.block("r2_expiry", expiry.code, expiry.info)
  else out.pass("r2_expiry", "expiry_in_future", { source: expiry.source, expires_at: new Date(expiry.at).toISOString(), matches_director_cutoff: expiry.at === R11_PREVIEW_VERIFY_DEADLINE })

  if (!credentials.accessKeyId || !credentials.secretAccessKey) return out.block("r2_credential", "credential_missing")
  const trimmed = [given.accessKeyId !== credentials.accessKeyId ? N.readAccessKeyId : "", given.secretAccessKey !== credentials.secretAccessKey ? N.readSecretAccessKey : ""].filter(Boolean)
  if (trimmed.length) out.pass("r2_credential_normalised", "surrounding_whitespace_removed", { names: trimmed })
  if (expiry.state === "failed") return out.skip("r2_connectivity", "expiry_gate_closed")
  // Without a recorded expiry no R2Client is constructed. Only bounded probes run.
  const credential: R2Credential = { role: "executor-read", bucket: R11_PREVIEW_BUCKET, ...credentials, expiresAt: expiry.state === "valid" ? new Date(expiry.at).toISOString() : "" }
  const malformed = !/^[A-Za-z0-9]{16,128}$/.test(credentials.accessKeyId) || !/^[\x21-\x7e]{16,256}$/.test(credentials.secretAccessKey)
  if (malformed) return out.block("r2_credential", "credential_malformed", shapeInfo(credentials) ?? { other: true })
  if (expiry.state === "valid") {
    const failure = checkR2Credential(credential, { role: "executor-read", bucket: R11_PREVIEW_BUCKET }, deps.now())
    if (failure) return out.block("r2_credential", failure)
    // Enforce the recorded expiry against the real reader with the clock moved to that instant.
    let sent = 0
    let clock = deps.now()
    const open = () => createR2ExecutorReader({ environment: "preview", credential, now: () => clock, sleep: deps.sleep, tempRoot: deps.tempRoot, request: async () => { sent++; throw new Error("unreachable") } })
    const reader = open()
    clock = expiry.at
    const refused = await reader.head(R11_PREVIEW_FIXTURE_OBJECT_KEY).then(() => false, (e) => e?.message === "credential_expired")
    let closed = false
    try { open() } catch (e) { closed = (e as Error).message === "credential_expired" }
    if (!refused || !closed || sent) return out.block("r2_expiry_enforced", "expiry_not_enforced")
    out.sim("r2_expiry_enforced", "reader_refuses_at_recorded_expiry_without_request", { requests_sent: 0 })
  }

  const probe = expiry.state === "absent"
  const r = probe ? new Recorder(out.checks, { prefix: "probe_", probe: true }) : out
  if (probe) out.block("r2_executor_path", "expiry_gated_reader_not_opened")
  const closeAt = Math.min(deps.now() + PROBE_WINDOW_MS, R11_PREVIEW_VERIFY_DEADLINE, expiry.state === "valid" ? expiry.at : Infinity)

  const LIST = `${BASE}?list-type=2&max-keys=1`
  const FIXTURE = `${BASE}/${R11_PREVIEW_FIXTURE_OBJECT_KEY}`
  const WRITE = `${BASE}/youtube-masters/r11-preview-write-probe-${randomBytes(6).toString("hex")}/shorts.mp4`
  const request = boundedR2(deps.request, (m, u) => (m === "GET" && u === LIST) || (m === "HEAD" && (u === BASE || u === FIXTURE)) || (m === "PUT" && u === WRITE))
  const call = async (method: string, url: string, signed: boolean, body?: Uint8Array) => {
    const remaining = closeAt - deps.now()
    if (remaining <= 0) throw new Error("probe_window_closed")
    const headers: Record<string, string> = body ? { "content-type": "application/octet-stream", "if-none-match": "*" } : {}
    const sent = signed
      ? signRequest({ method, url: new URL(url), headers, payloadHash: body ? sha256Of(body) : EMPTY_SHA256, credentials, region: "auto", now: deps.now() })
      : headers
    const response = await request(url, { method, headers: { ...sent, "accept-encoding": "identity" }, body: body as BodyInit | undefined, redirect: "error", credentials: "omit", signal: AbortSignal.timeout(Math.min(15_000, remaining)) })
    const text = method === "HEAD" ? "" : (await response.text()).slice(0, 8192)
    const code = /<Code>([A-Za-z]+)<\/Code>/.exec(text)?.[1] ?? ""
    return { status: response.status, text, s3: code ? (S3_CODES.has(code) ? code : "unlisted") : "none" }
  }
  const describe = (x: { status: number; s3: string }): Diagnostic => ({ status: x.status, s3_code: x.s3 })

  const anonymous = await call("GET", LIST, false).catch(() => null)
  if (anonymous && [400, 401, 403].includes(anonymous.status)) r.pass("r2_unsigned_denied", "unsigned_request_rejected", describe(anonymous))
  else if (anonymous?.status === 200) {
    r.block("r2_unsigned_denied", "unsigned_request_accepted")
    return
  } else r.block("r2_unsigned_denied", "unsigned_request_inconclusive", anonymous ? describe(anonymous) : undefined)

  const list = await call("GET", LIST, true).catch(() => null)
  let authenticated = false
  if (list?.status === 200 && list.text.includes("<ListBucketResult") && list.text.includes(`<Name>${R11_PREVIEW_BUCKET}</Name>`)) {
    authenticated = true
    r.pass("r2_authenticated_read", "list_objects_v2", { bucket: R11_PREVIEW_BUCKET, endpoint: R11_R2_ENDPOINT, bucket_empty: !list.text.includes("<Contents>") })
  } else if (list && list.s3 === "AccessDenied") {
    const head = await call("HEAD", BASE, true).catch(() => null)
    authenticated = head?.status === 200
    if (authenticated) r.pass("r2_authenticated_read", "head_bucket", { bucket: R11_PREVIEW_BUCKET, endpoint: R11_R2_ENDPOINT })
  }
  if (!authenticated) {
    r.block("r2_authenticated_read", list ? "read_rejected" : "network", { ...(list ? describe(list) : {}), ...(shapeInfo(credentials) ?? {}) })
    r.skip("r2_write_denied", "requires_authenticated_read")
    out.skip("r2_production_bucket_denial", "requires_authenticated_read")
    return
  }

  const write = await call("PUT", WRITE, true, new Uint8Array([0])).catch(() => null)
  if (write?.status === 403 && (write.s3 === "AccessDenied" || write.s3 === "none")) r.pass("r2_write_denied", "write_forbidden", describe(write))
  else r.block("r2_write_denied", write ? "write_not_denied" : "network", write ? describe(write) : undefined)

  if (expiry.state === "valid") await checkProductionDenial(credentials, deps, closeAt, out)
  else out.skip("r2_production_bucket_denial", "requires_expiry")

  const head = await call("HEAD", FIXTURE, true).catch(() => null)
  if (head?.status === 404) r.block("r2_fixture_staged", "fixture_not_staged", { status: 404 })
  else if (head?.status !== 200) r.block("r2_fixture_staged", "fixture_head_failed", head ? describe(head) : undefined)
  else if (probe) {
    r.pass("r2_fixture_staged", "fixture_head_ok", { status: 200 })
    out.skip("r2_fixture_retrieval", "requires_expiry")
  } else {
    r.pass("r2_fixture_staged", "fixture_head_ok", { status: 200 })
    try {
      const reader = createR2ExecutorReader({
        environment: "preview", credential, now: deps.now, sleep: deps.sleep, tempRoot: deps.tempRoot,
        request: boundedR2(deps.request, (m, u) => (m === "GET" || m === "HEAD") && u === FIXTURE),
      })
      await reader.head(R11_PREVIEW_FIXTURE_OBJECT_KEY)
      const { bytes } = await reader.retrievePreviewFixture()
      out.pass("r2_fixture_retrieval", "retrieved_digest_matches_record", { byte_length: bytes.byteLength, sha256: sha256Of(bytes) })
    } catch (error) {
      out.block("r2_fixture_retrieval", safeCode(error, "retrieval_error"))
    }
  }
}

/**
 * One denial-only HEAD on a random, nonexistent key in the Production bucket,
 * signed with the Preview read token. A HEAD returns no object content. Only
 * 403 counts; 404 would mean the token was allowed to look.
 */
async function checkProductionDenial(credentials: SigV4Credentials, deps: PreviewDeps, closeAt: number, out: Recorder): Promise<void> {
  const id = "r2_production_bucket_denial"
  const url = `${R11_R2_ENDPOINT}/${R11_PRODUCTION_BUCKET}/youtube-masters/r11-denial-probe-${randomBytes(16).toString("hex")}/long.mp4`
  const remaining = closeAt - deps.now()
  if (remaining <= 0) return out.block(id, "probe_window_closed")
  const request = boundedR2(deps.request, (m, u) => m === "HEAD" && u === url)
  try {
    const headers = signRequest({ method: "HEAD", url: new URL(url), payloadHash: EMPTY_SHA256, credentials, region: "auto", now: deps.now() })
    const { status } = await request(url, { method: "HEAD", headers, redirect: "error", credentials: "omit", signal: AbortSignal.timeout(Math.min(15_000, remaining)) })
    const info = { method: "HEAD", bucket: R11_PRODUCTION_BUCKET, status }
    if (status === 403) out.pass(id, "production_access_forbidden", info)
    else out.block(id, "production_access_not_denied", info)
  } catch {
    out.block(id, "network")
  }
}

// ---------------------------------------------------------------- Database

const sample = (ref: string) => `postgresql://${R11_DATABASE_ROLE}.${ref}:unused@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres`
function refuses(fn: () => unknown) {
  try {
    fn()
    return false
  } catch {
    return true
  }
}

async function inspectSchema(q: Query) {
  const extra = await q(
    `SELECT count(*)::int AS n FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE c.relkind IN ('r','v','m','p','f') AND n.nspname NOT IN ('pg_catalog','information_schema','pg_toast')
      AND has_schema_privilege(current_user,n.oid,'USAGE') AND has_table_privilege(current_user,c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
      AND NOT (n.nspname='public' AND c.relname IN ('AiJob','YouTubePost','OperationalEvent'))`, [],
  )
  if (extra.rows[0]?.n !== 0) throw new Error("database_extra_grants")
  const indexes = await q(`SELECT count(*)::int AS n FROM pg_indexes WHERE schemaname='public' AND indexname IN ('AiJob_claimedBy_idx','AiJob_pkey','YouTubePost_pkey','OperationalEvent_pkey')`, [])
  if (indexes.rows[0]?.n !== 4) throw new Error("database_index_missing")
  const policies = await q(`SELECT count(*)::int AS n FROM pg_policies WHERE schemaname='public' AND current_user = ANY(roles)`, [])
  if (policies.rows[0]?.n !== 6) throw new Error("database_policy_mismatch")
}

async function checkDatabase(env: Env, deps: PreviewDeps, out: Recorder, channelId: string | null): Promise<void> {
  if (refuses(() => parseDatabaseTarget(sample(PRODUCTION_SUPABASE_PROJECT_REF), "preview")) && !resolvePreviewDatabase(sample(PRODUCTION_SUPABASE_PROJECT_REF)).ok && refuses(() => parseDatabaseTarget(sample(APPROVED_PREVIEW_PROJECT_REF), "production"))) {
    out.pass("database_production_refused", "parser_refuses_cross_environment_binding")
  } else return out.block("database_production_refused", "parser_accepted_cross_binding")

  const raw = env[N.databaseUrl]
  const resolved = resolvePreviewDatabase(raw)
  if (!resolved.ok) {
    const d = resolved.diagnosis
    return out.block("database_url_contract", resolved.code, {
      reasons: d.reasons, host_class: d.hostClass, role_class: d.roleClass, project_class: d.projectClass, port_class: d.portClass,
      query_names: d.queryNames, ...(d.sslmode ? { sslmode: d.sslmode } : {}),
    })
  }
  const { target, acceptedSslmode } = resolved
  out.pass("database_url_contract", acceptedSslmode ? "accepted_after_dropping_sslmode" : "strict_contract_met", {
    host_class: target.host.endsWith(".pooler.supabase.com") ? "pooler" : "direct", port: target.port, project: APPROVED_PREVIEW_PROJECT_REF,
    ...(acceptedSslmode ? { sslmode: acceptedSslmode } : {}),
  })

  const sessions: PreviewSession[] = []
  let stage = "database_tls"
  try {
    const ca = await deps.loadCa()
    stage = "database_login"
    const a = await deps.connect(target, ca, "ev-r11-preview-verify")
    sessions.push(a)
    if (!a.tlsVerified) return out.block("database_tls", "database_tls_rejected")
    out.pass("database_tls", "pinned_ca_verified")
    const who = await a.query(`SELECT current_user AS usr, session_user AS sess, to_char(rolvaliduntil AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"') AS until FROM pg_roles WHERE rolname=current_user`, [])
    if (who.rows[0]?.usr !== R11_DATABASE_ROLE || who.rows[0]?.sess !== R11_DATABASE_ROLE) throw new Error("database_role_rejected")
    out.pass("database_login", R11_DATABASE_ROLE, { role_valid_until: String(who.rows[0].until ?? "unset") })
    stage = "database_grants_schema"
    await assertExecutorDatabase(a.query)
    await inspectSchema(a.query)
    out.pass(stage, "grants_policies_columns_indexes_match")
    stage = "database_connect_second"
    const b = await deps.connect(target, ca, "ev-r11-preview-verify-2")
    sessions.push(b)
    const attempt = async (id: string, detail: string, fn: () => Promise<unknown>, kind: "pass" | "sim" = "pass") => {
      try {
        const info = (await fn()) as Diagnostic | undefined
        out[kind](id, detail, info ?? undefined)
      } catch (error) {
        out.block(id, databaseErrorCode(error))
      }
    }
    await attempt("database_advisory_lock", "second_session_excluded_then_admitted", () => rehearseAdvisoryLock(a.query, b.query))
    await attempt("database_grants_exercised", "reservation_denials_concurrency_audit_rolled_back", () => rehearseExecutorGrants(a.query, b.query, deps.now()))
    await attempt("rehearsal_dispatch", "long_and_shorts_dispatched_to_simulated_upload", () => rehearseDispatch(a.query, { now: deps.now(), channelId }), "sim")
  } catch (error) {
    out.block(stage, databaseErrorCode(error))
  } finally {
    await Promise.all(sessions.map((s) => s.end().catch(() => undefined)))
  }
}

// ---------------------------------------------------------------- YouTube

async function checkYouTube(env: Env, deps: PreviewDeps, out: Recorder): Promise<string | null> {
  let stage = "youtube_credential"
  try {
    const credential = loadPreviewOAuth(env[N.oauthClient], env[N.oauthToken])
    out.pass(stage, "separate_preview_desktop_client")
    stage = "youtube_readonly_auth"
    const result = await verifyReadonlyYouTube(readonlyYouTubeRequest(deps.request), credential, { sleep: deps.sleep })
    out.pass(stage, "refreshed_exact_readonly_scope_expected_channel", {
      scope: result.scope, channel_id: result.channelId, retries: result.retries,
      refresh_token_expires_in_seconds: result.refreshTokenExpiresInSeconds ?? "not_reported",
    })
    return result.channelId
  } catch (error) {
    if (error instanceof ReadonlyYouTubeError) out.block(stage, error.code, error.observed)
    else out.block(stage, safeCode(error, "youtube_error"))
    return null
  }
}

// ---------------------------------------------------------------- Entry

export async function runPreviewVerification(env: Env, deps: PreviewDeps, timeoutMs = R11_PREVIEW_VERIFY_TIMEOUT_MS): Promise<PreviewVerifyReport> {
  const runId = /^\d{1,20}$/.test(env.GITHUB_RUN_ID ?? "") ? `gha-${env.GITHUB_RUN_ID}` : "unknown"
  const checks: PreviewCheck[] = []
  const out = new Recorder(checks)
  const done = (): PreviewVerifyReport => ({ environment: "preview", runId, ok: checks.length > 0 && !checks.some((c) => c.classification === "BLOCKED"), checks: [...checks] })

  const gate = checkPreviewGate(env, deps.now())
  if (gate) {
    out.block("gate", gate)
    return done()
  }
  out.pass("gate", "activation_disabled_staging_absent_first_attempt", { executor_enabled_variable: env.EV_R11_EXECUTOR_ENABLED ? "0" : "unset" })
  if (checkLiveGate(env, "production") !== "activation_on_hold") {
    out.block("production_gate", "production_gate_open")
    return done()
  }
  const names = [N.readAccessKeyId, N.readSecretAccessKey, N.databaseUrl, N.oauthClient, N.oauthToken]
  out.pass("secret_presence", "presence_by_name", Object.fromEntries(names.map((n) => [n, env[n] ? "present" : "absent"])))

  const isolate = async (id: string, fn: (own: Recorder) => Promise<unknown>) => {
    const own = new Recorder([])
    let timer: NodeJS.Timeout | undefined
    try {
      await Promise.race([
        fn(own),
        new Promise((_, reject) => (timer = setTimeout(() => reject(new Error("verification_timeout")), timeoutMs))),
      ])
    } catch (error) {
      own.block(id, safeCode(error, "check_error"))
    } finally {
      clearTimeout(timer)
    }
    checks.push(...own.checks)
  }
  let channelId: string | null = null
  await Promise.all([
    isolate("environment_branch_policy", async (own) => {
      await inspectEnvironment(deps.github, "ev-r11-youtube-preview", R11_PREVIEW_VERIFY_REF.replace("refs/heads/", ""), false)
      own.pass("environment_branch_policy", "single_exact_branch_allowed")
    }),
    isolate("r2", (own) => checkR2(env, deps, own)),
    (async () => {
      await isolate("youtube", async (own) => {
        channelId = await checkYouTube(env, deps, own)
      })
      await isolate("database", (own) => checkDatabase(env, deps, own, channelId))
    })(),
  ])
  if (!checks.some((c) => c.id === "r2_production_bucket_denial")) out.skip("r2_production_bucket_denial", "requires_usable_credential")
  try {
    const left = (await readdir(deps.tempRoot)).filter((n) => n.startsWith("ev-r11-"))
    if (left.length) out.block("temporary_cleanup", "temporary_media_left")
    else out.pass("temporary_cleanup", "no_temporary_media")
  } catch {
    out.block("temporary_cleanup", "temp_root_unavailable")
  }
  return done()
}
