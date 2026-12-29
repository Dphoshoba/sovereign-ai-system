import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { APPROVED_PREVIEW_HOST } from "../../src/lib/preview-postgres"
import { loadExecutorSecrets, parseDatabaseTarget, R11_BINDINGS, R11_PREVIEW_DATABASE_HOST, resolveExecutorDatabase, resolveOperatorDatabase } from "../../lib/youtube/ev-r11/credentials"
import { R11_DESTINATION_CHANNEL_ID, loadPreviewOAuth, R11_CHANNELS_URL, R11_LIVE_OAUTH_CLIENT_ID, R11_READONLY_SCOPE, R11_TOKEN_URL, ReadonlyYouTubeError, readonlyYouTubeRequest, verifyReadonlyYouTube } from "../../lib/youtube/ev-r11/readonly-youtube"
import { databaseErrorCode, diagnoseDatabaseTarget, resolvePreviewDatabase } from "../../lib/youtube/ev-r11/preview-database"
import { checkPreviewGate, loadPinnedCa, previewClientConfig, R11_PREVIEW_VERIFY_DEADLINE, resolveExpiry, runPreviewVerification, type PreviewDeps } from "../../lib/youtube/ev-r11/preview-verify"
import { createR2ExecutorReader, createR2StagingWriter } from "../../lib/youtube/ev-r11/r2-storage"
import { baselineFor, fixtureCredential, mp4Fixture } from "./fake-r2"
import { CHANNEL, clientJson, FakePreview, PREVIEW_DB, previewEnv, READ, TOKEN_JSON, WRITE } from "./fake-preview"

const NOW = Date.parse("2026-12-30T00:00:00.000Z")
const repo = path.resolve(__dirname, "../..")
const prod = R11_BINDINGS.production.databaseProjectRef
const noSleep = async () => undefined
const oauth = loadPreviewOAuth(clientJson(), TOKEN_JSON)
const failure = async (p: Promise<unknown>) => {
  try {
    await p
  } catch (error) {
    return error as ReadonlyYouTubeError
  }
  throw new Error("expected_failure")
}

describe("EV-R11 Preview database contract", () => {
  it("keeps the strict parser and the Production contract free of query parameters", () => {
    for (const mode of ["require", "verify-ca", "verify-full"]) {
      expect(() => parseDatabaseTarget(`${PREVIEW_DB}?sslmode=${mode}`, "preview")).toThrow("database_binding_rejected")
      expect(() => resolveExecutorDatabase(`${PREVIEW_DB.replace("emmzoeeaznhpwevqprkn", prod)}?sslmode=${mode}`, "production")).toThrow("database_binding_rejected")
    }
    for (const bad of [`${PREVIEW_DB}?`, `${PREVIEW_DB}#`, ` ${PREVIEW_DB}`, PREVIEW_DB.replace("fixturepass", "%zz")]) expect(() => parseDatabaseTarget(bad, "preview")).toThrow("database_binding_rejected")
  })

  it("applies one contract to the Preview verifier, executor and operator paths", () => {
    expect(R11_PREVIEW_DATABASE_HOST).toBe(APPROVED_PREVIEW_HOST)
    const env = previewEnv({ EV_R11_DATABASE_URL: `${PREVIEW_DB}?sslmode=require` })
    expect(loadExecutorSecrets(env, "preview").database).toEqual(parseDatabaseTarget(PREVIEW_DB, "preview"))
    const operator = PREVIEW_DB.replace("ev_r11_executor", "postgres")
    expect(resolveOperatorDatabase(`${operator}?sslmode=require`, "preview")).toEqual(resolveOperatorDatabase(operator, "preview"))
    for (const bad of [`${operator}?sslmode=disable`, `${operator}#x`, operator.replace(":5432/postgres", ":5432/other"), operator.replace(":5432", ":6543"), operator.replace("aws-0", "aws-1"), operator.replace("emmzoeeaznhpwevqprkn", prod)]) {
      expect(() => resolveOperatorDatabase(bad, "preview")).toThrow("database_binding_rejected")
    }
    expect(() => resolveExecutorDatabase(PREVIEW_DB.replace("aws-0", "aws-1"), "preview")).toThrow("database_binding_rejected")
  })

  it("accepts one safe sslmode and passes no URL parameters to pg", () => {
    expect(resolvePreviewDatabase(PREVIEW_DB)).toMatchObject({ ok: true, acceptedSslmode: null })
    for (const mode of ["require", "verify-ca", "verify-full"]) {
      const r = resolvePreviewDatabase(`${PREVIEW_DB}?sslmode=${mode}`)
      expect(r).toEqual({ ok: true, acceptedSslmode: mode, target: parseDatabaseTarget(PREVIEW_DB, "preview") })
      if (!r.ok) return
      const config = previewClientConfig(r.target, "CA", "x")
      expect(config.ssl).toEqual({ ca: "CA", rejectUnauthorized: true })
      expect(Object.keys(config).sort()).toEqual(["application_name", "connectionTimeoutMillis", "database", "host", "password", "port", "ssl", "statement_timeout", "user"])
    }
  })

  it.each([
    ["?sslmode=disable"], ["?sslmode=prefer"], ["?sslmode=no-verify"], ["?sslmode=require&sslrootcert=x"], ["?pgbouncer=true"], ["?sslmode=require#x"], ["?sslmode=require&sslmode=disable"],
  ])("refuses %s", (suffix) => expect(resolvePreviewDatabase(PREVIEW_DB + suffix).ok).toBe(false))

  it.each([
    [PREVIEW_DB.replace(":5432", ":6543"), "port_rejected"],
    [PREVIEW_DB.replace("aws-0", "aws-1"), "preview_host_not_approved_pooler"],
    ["postgresql://ev_r11_executor:fixturepass@db.emmzoeeaznhpwevqprkn.supabase.co:5432/postgres", "preview_host_not_approved_pooler"],
    [PREVIEW_DB.replace(":5432", ""), "port_rejected"],
    [PREVIEW_DB.replace("ev_r11_executor", "postgres"), "role_rejected"],
    [PREVIEW_DB.replace("emmzoeeaznhpwevqprkn", prod), "production_ref_present"],
    [PREVIEW_DB.replace("emmzoeeaznhpwevqprkn", "z".repeat(20)), "project_binding_rejected"],
    [PREVIEW_DB.replace(".emmzoeeaznhpwevqprkn", ""), "pooler_user_missing_project_suffix"],
    [PREVIEW_DB.replace("postgresql:", "mysql:"), "scheme_rejected"],
    [PREVIEW_DB.replace("aws-0-ap-southeast-2.pooler.supabase.com", "db.example.com"), "host_class_rejected"],
    [PREVIEW_DB.replace("/postgres", "/other"), "database_path_rejected"],
    [PREVIEW_DB + "?pgbouncer=true", "query_present"],
    [PREVIEW_DB + "#frag", "fragment_present"],
    [PREVIEW_DB.replace(":fixturepass", ""), "password_empty"],
    [PREVIEW_DB + "\n", "surrounding_whitespace"],
    [`"${PREVIEW_DB}"`, "surrounding_quotes"],
    [`EV_R11_DATABASE_URL=${PREVIEW_DB}`, "assignment_prefix"],
    [PREVIEW_DB.replace("fixturepass", "[YOUR-PASSWORD]"), "password_placeholder"],
    [PREVIEW_DB.replace("fixturepass", "fixturepass%zz"), "password_encoding_invalid"],
    ["fixturepass", "scheme_rejected"],
  ])("diagnoses %#", (raw, reason) => {
    for (const value of [raw, raw.includes("?") || raw.includes("#") || /["\n]$/.test(raw) ? raw : `${raw}?sslmode=require`]) {
      if (raw.includes("[YOUR")) {
        expect(diagnoseDatabaseTarget(value).reasons).toContain(reason)
        continue
      }
      const r = resolvePreviewDatabase(value)
      expect(r.ok).toBe(false)
      if (!r.ok) expect(r.diagnosis.reasons).toContain(reason)
      expect(JSON.stringify(r)).not.toMatch(/fixturepass|example\.com|zzzz/)
    }
  })

  it("reports classes and allowlisted query names only", () => {
    const d = diagnoseDatabaseTarget(`${PREVIEW_DB.replace(":5432", ":6543")}?sslmode=verify-full&pgbouncer=true&leakname=leakvalue`)
    expect(d).toMatchObject({ portClass: "transaction_pooler_6543", hostClass: "pooler", roleClass: "ev_r11_executor", projectClass: "preview", queryNames: ["sslmode", "pgbouncer", "unlisted"], sslmode: "verify-full" })
    expect(JSON.stringify(d)).not.toContain("leak")
    expect(JSON.stringify(diagnoseDatabaseTarget(`${PREVIEW_DB}?sslmode=leakvalue`))).not.toContain("leak")
    expect(databaseErrorCode(Object.assign(new Error('password authentication failed for user "leak"'), { code: "28P01" }))).toBe("database_auth_rejected")
    expect(databaseErrorCode(Object.assign(new Error("Tenant or user not found"), { code: "XX000" }))).toBe("database_pooler_tenant_rejected")
    expect(databaseErrorCode(new Error("leak value"))).toBe("database_error")
  })
})

describe("EV-R11 read-only YouTube adapter", () => {
  let cloud: FakePreview
  const run = () => verifyReadonlyYouTube(cloud.request, oauth, { sleep: noSleep, timeoutMs: 50 })
  const token = (extra: object) => () => Response.json({ token_type: "Bearer", access_token: "fixtureaccess", scope: R11_READONLY_SCOPE, ...extra })
  beforeEach(() => {
    cloud = new FakePreview()
  })

  it("confirms the expected channel with read-only scope", async () => {
    expect(await run()).toEqual({ scope: R11_READONLY_SCOPE, channelId: R11_DESTINATION_CHANNEL_ID, refreshTokenExpiresInSeconds: 500000, retries: 0 })
    expect(cloud.google).toEqual([R11_TOKEN_URL, R11_CHANNELS_URL])
  })

  it("refuses the live client, its project and any other project", () => {
    expect(readFileSync(path.join(repo, "lib/youtube/cloud-executor/scheduled-provider.ts"), "utf8")).toContain(`"${R11_LIVE_OAUTH_CLIENT_ID}"`)
    expect(() => loadPreviewOAuth(clientJson({ client_id: R11_LIVE_OAUTH_CLIENT_ID }), TOKEN_JSON)).toThrow("oauth_live_client_rejected")
    expect(() => loadPreviewOAuth(clientJson({ client_id: "357062661911-other.apps.googleusercontent.com" }), TOKEN_JSON)).toThrow("oauth_live_client_rejected")
    expect(() => loadPreviewOAuth(clientJson({ project_id: "other" }), TOKEN_JSON)).toThrow("oauth_project_rejected")
    expect(() => loadPreviewOAuth(clientJson({ project_id: undefined }), TOKEN_JSON)).toThrow("oauth_project_rejected")
    expect(() => loadPreviewOAuth(clientJson(), JSON.stringify({ refresh_token: "x", client_id: "other" }))).toThrow("oauth_token_client_mismatch")
    expect(() => loadPreviewOAuth("", TOKEN_JSON)).toThrow("oauth_credential_missing")
  })

  it("reports only the shape of unusable JSON", () => {
    const error = (() => {
      try {
        loadPreviewOAuth(JSON.stringify({ web: { client_id: "leak", client_secret: "leak" } }), "leak")
      } catch (e) {
        return e as ReadonlyYouTubeError
      }
    })()!
    expect(error.code).toBe("oauth_credential_invalid")
    expect(error.observed).toMatchObject({ client_has_web: true, client_has_installed: false, token_is_json_object: false })
    expect(JSON.stringify(error.observed)).not.toContain("leak")
  })

  it("restricts transport to two exact requests", async () => {
    const request = readonlyYouTubeRequest(async () => new Response("ok"))
    const init = { method: "GET", redirect: "error" as const }
    for (const url of ["https://www.googleapis.com/upload/youtube/v3/videos", `${R11_CHANNELS_URL}&x=1`, "https://www.googleapis.com/youtube/v3/videos", R11_TOKEN_URL]) {
      await expect(request(url, init)).rejects.toThrow("network_policy")
    }
    await expect(request(R11_CHANNELS_URL, { ...init, method: "POST" })).rejects.toThrow("network_policy")
    await expect(request(R11_CHANNELS_URL, { method: "GET" })).rejects.toThrow("network_policy")
  })

  it("reports allowlisted refresh errors", async () => {
    cloud.token = () => Response.json({ error: "invalid_grant", error_description: "leak" }, { status: 400 })
    expect((await failure(run())).observed).toEqual({ status: 400, oauth_error: "invalid_grant" })
    cloud.token = () => Response.json({ error: "leak" }, { status: 401 })
    expect((await failure(run())).observed.oauth_error).toBe("unlisted")
  })

  it("rejects wider scopes before reading the channel", async () => {
    cloud.token = token({ scope: `${R11_READONLY_SCOPE} https://www.googleapis.com/auth/youtube.upload leak` })
    expect((await failure(run())).observed).toEqual({ scope_count: 3, observed_scopes: ["unlisted", "youtube.readonly", "youtube.upload"] })
    for (const scope of ["", undefined, "https://www.googleapis.com/auth/youtube"]) {
      cloud.token = token({ scope })
      await expect(run()).rejects.toThrow("oauth_scope_rejected")
    }
    expect(cloud.google).not.toContain(R11_CHANNELS_URL)
  })

  it("rejects another channel and reports its ID", async () => {
    const id = "UC" + "x".repeat(22)
    cloud.channel = () => Response.json({ items: [{ ...CHANNEL, id }] })
    expect((await failure(run())).observed).toEqual({ observed_channel_id: id, title_matches: true, handle_matches: true })
    cloud.channel = () => Response.json({ items: [] })
    expect((await failure(run())).observed).toEqual({ channel_count: 0 })
    cloud.channel = () => Response.json({ error: { errors: [{ reason: "accessNotConfigured" }], message: "leak" } }, { status: 403 })
    expect((await failure(run())).observed).toEqual({ status: 403, reason: "accessNotConfigured" })
  })

  it("recovers from interruption and fails closed on timeout", async () => {
    const good = cloud.channel
    cloud.channel = () => {
      cloud.channel = good
      throw new TypeError("fetch failed")
    }
    expect((await run()).retries).toBe(1)
    const hanging: typeof fetch = (_input, init) => new Promise((_, reject) => init!.signal!.addEventListener("abort", () => reject(init!.signal!.reason)))
    await expect(verifyReadonlyYouTube(hanging, oauth, { sleep: noSleep, timeoutMs: 5 })).rejects.toThrow("youtube_retry_exhausted")
  })
})

describe("EV-R11 connected Preview verification", () => {
  let cloud: FakePreview
  let tempRoot: string
  let connections: number
  const deps = (extra: Partial<PreviewDeps> = {}): PreviewDeps => ({
    request: cloud.request, github: cloud.github, tempRoot, now: () => NOW, sleep: noSleep, loadCa: () => loadPinnedCa(repo),
    connect: async () => {
      connections++
      throw Object.assign(new Error("fixturepass"), { code: "28P01" })
    },
    ...extra,
  })
  const verify = async (extra: Record<string, string | undefined> = {}, d: Partial<PreviewDeps> = {}) => {
    const env = previewEnv(extra)
    const report = await runPreviewVerification(env, deps(d))
    const text = JSON.stringify(report)
    for (const secret of [READ.accessKeyId, READ.secretAccessKey, "fixturepass", "fixtureclientsecret", "fixturerefresh", "fixtureaccess"]) expect(text).not.toContain(secret)
    return { ok: report.ok, ...Object.fromEntries(report.checks.map((c) => [c.id, `${c.classification}:${c.detail}`])) } as Record<string, string | boolean>
  }
  beforeEach(() => {
    cloud = new FakePreview()
    connections = 0
    tempRoot = mkdtempSync(path.join(tmpdir(), "verify-test-"))
  })
  afterEach(() => rmSync(tempRoot, { recursive: true, force: true }))

  it("refuses reruns, other hosts, excess runs and staging credentials", async () => {
    expect(checkPreviewGate(previewEnv(), NOW)).toBeNull()
    expect(checkPreviewGate(previewEnv({ EV_R11_EXECUTOR_ENABLED: "0" }), NOW)).toBeNull()
    expect(checkPreviewGate(previewEnv({ GITHUB_RUN_ATTEMPT: "2" }), NOW)).toBe("rerun_rejected")
    expect(checkPreviewGate(previewEnv({ GITHUB_REF: "refs/heads/cursor/ev-r11-r2-youtube-19ea" }), NOW)).toBe("host_rejected")
    expect(checkPreviewGate(previewEnv({ GITHUB_REF: "refs/heads/main" }), NOW)).toBe("host_rejected")
    expect(checkPreviewGate(previewEnv({ VERCEL: "1" }), NOW)).toBe("host_rejected")
    expect(checkPreviewGate(previewEnv({ GITHUB_RUN_NUMBER: "9" }), NOW)).toBe("run_budget_exhausted")
    expect(checkPreviewGate(previewEnv(), R11_PREVIEW_VERIFY_DEADLINE)).toBe("verification_window_closed")
    expect(checkPreviewGate(previewEnv({ EV_R11_EXECUTOR_ENABLED: "1" }), NOW)).toBe("executor_enabled_refused")
    expect(checkPreviewGate(previewEnv({ EV_R11_STAGING_PRESENT: "true" }), NOW)).toBe("staging_credential_in_executor")
    expect(checkPreviewGate(previewEnv({ EV_R11_STAGING_PRESENT: undefined }), NOW)).toBe("staging_presence_unchecked")
    expect(await verify({ GITHUB_RUN_ATTEMPT: "2" })).toEqual({ ok: false, gate: "BLOCKED:rerun_rejected" })
    expect([cloud.r2.calls.length, cloud.google.length, connections]).toEqual([0, 0, 0])
  })

  it("checks every provider independently", async () => {
    expect(await verify({ EV_R11_DATABASE_URL: "bad" })).toMatchObject({ ok: false, database_url_contract: "BLOCKED:database_malformed", r2_write_denied: "VERIFIED:write_forbidden", youtube_readonly_auth: "VERIFIED:refreshed_exact_readonly_scope_expected_channel", r2_fixture_staged: "BLOCKED:fixture_not_staged" })
    const r = await verify({ EV_R11_R2_READ_ACCESS_KEY_ID: "", YOUTUBE_TOKEN_JSON: "" })
    expect(r).toMatchObject({ r2_credential: "BLOCKED:credential_missing", youtube_credential: "BLOCKED:oauth_credential_missing", database_login: "BLOCKED:database_auth_rejected" })
    expect(await verify({ EV_R11_DATABASE_URL: PREVIEW_DB.replace(":5432", ":6543") })).toMatchObject({ database_production_refused: "VERIFIED:parser_refuses_cross_environment_binding" })
    expect(connections).toBe(1)
  })

  it("gates on expiry from a variable or a secret", async () => {
    const future = "2027-01-20T00:00:00Z"
    expect(resolveExpiry("", future, NOW)).toMatchObject({ state: "valid", source: "secret" })
    expect(resolveExpiry(future, "2027-01-21T00:00:00Z", NOW)).toMatchObject({ code: "expiry_conflict" })
    expect(resolveExpiry("forever", "", NOW)).toMatchObject({ code: "expiry_malformed" })
    for (const extra of [{ EV_R11_R2_READ_EXPIRES_AT: "2026-12-01T00:00:00Z" }, { EV_R11_R2_READ_EXPIRES_AT: "", EV_R11_R2_READ_EXPIRES_AT_SECRET: "2026-12-01" }]) {
      expect(await verify(extra)).toMatchObject({ r2_expiry: "BLOCKED:credential_expired", r2_connectivity: "NOT TESTED:expiry_gate_closed" })
    }
    expect(cloud.r2.calls).toHaveLength(0)
  })

  it("enforces the recorded expiry and the environment branch policy", async () => {
    expect(new Date(R11_PREVIEW_VERIFY_DEADLINE).toISOString()).toBe("2027-01-04T00:00:00.000Z")
    expect(await verify()).toMatchObject({ r2_expiry_enforced: "SIMULATED:reader_refuses_at_recorded_expiry_without_request", environment_branch_policy: "VERIFIED:single_exact_branch_allowed" })
    cloud.branch = "cursor/*"
    expect(await verify()).toMatchObject({ ok: false, environment_branch_policy: "BLOCKED:environment_branch_policy_mismatch", r2_write_denied: "VERIFIED:write_forbidden" })
  })

  it("sends one HEAD to Production and accepts only 403", async () => {
    const production = () => cloud.r2.calls.filter((c) => c.path.startsWith(`/${R11_BINDINGS.production.bucket}`))
    expect(await verify()).toMatchObject({ r2_production_bucket_denial: "VERIFIED:production_access_forbidden" })
    expect(production()).toEqual([{ method: "HEAD", path: expect.stringMatching(/\/youtube-masters\/r11-denial-probe-[a-f0-9]{32}\/long\.mp4$/) }])
    for (const status of [200, 400, 401, 404, 500]) {
      cloud.productionStatus = status
      cloud.r2.calls.length = 0
      expect(await verify()).toMatchObject({ r2_production_bucket_denial: "BLOCKED:production_access_not_denied" })
      expect(production()).toHaveLength(1)
    }
    cloud.r2.calls.length = 0
    expect(await verify({ EV_R11_R2_READ_EXPIRES_AT: "" })).toMatchObject({ r2_production_bucket_denial: "NOT TESTED:requires_expiry" })
    expect(await verify({ EV_R11_R2_READ_EXPIRES_AT: "2026-12-01" })).toMatchObject({ r2_production_bucket_denial: "NOT TESTED:requires_usable_credential" })
    cloud.r2.revoked.add(READ.accessKeyId)
    expect(await verify()).toMatchObject({ r2_production_bucket_denial: "NOT TESTED:requires_authenticated_read" })
    expect(production()).toHaveLength(0)
  })

  it("limits missing expiry to labelled probes and stays blocked", async () => {
    const r = await verify({ EV_R11_R2_READ_EXPIRES_AT: "" })
    expect(r).toMatchObject({ ok: false, r2_expiry: "BLOCKED:expiry_absent_in_variable_and_secret", r2_executor_path: "BLOCKED:expiry_gated_reader_not_opened", probe_r2_authenticated_read: "VERIFIED:list_objects_v2", probe_r2_write_denied: "VERIFIED:write_forbidden" })
    expect(r.r2_authenticated_read).toBeUndefined()
    expect(cloud.r2.objects.size).toBe(0)
  })

  it("counts only a 403 after a successful read as write denial", async () => {
    cloud.listDenied = true
    expect(await verify()).toMatchObject({ r2_authenticated_read: "VERIFIED:head_bucket" })
    cloud.writeStatus = new Response("", { status: 401 })
    expect(await verify()).toMatchObject({ r2_write_denied: "BLOCKED:write_not_denied" })
    cloud.writeStatus = new Response("", { status: 200 })
    expect(await verify()).toMatchObject({ r2_write_denied: "BLOCKED:write_not_denied" })
    cloud.r2.calls.length = 0
    cloud.r2.revoked.add(READ.accessKeyId)
    expect(await verify()).toMatchObject({ r2_authenticated_read: "BLOCKED:read_rejected", r2_write_denied: "NOT TESTED:requires_authenticated_read" })
    expect(cloud.r2.calls.some((c) => c.method === "PUT")).toBe(false)
    cloud.publicBucket = true
    expect(await verify()).toMatchObject({ r2_unsigned_denied: "BLOCKED:unsigned_request_accepted" })
  })

  it("describes malformed R2 credentials without values", async () => {
    const report = await runPreviewVerification(previewEnv({ EV_R11_R2_READ_SECRET_ACCESS_KEY: WRITE.secretAccessKey + "\n" }), deps())
    expect(report.checks.find((c) => c.id === "r2_credential")).toEqual({ id: "r2_credential", classification: "BLOCKED", detail: "credential_malformed", info: { access_key_id_shape: [], secret_access_key_shape: ["surrounding_whitespace"] } })
  })

  it("fails closed on timeouts, unverified TLS and leftover media", async () => {
    mkdirSync(path.join(tempRoot, "ev-r11-left"))
    const r = await verify({}, { connect: () => new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error("x y"), { code: "57014" })), 5)) })
    expect(r).toMatchObject({ database_login: "BLOCKED:database_statement_timeout", temporary_cleanup: "BLOCKED:temporary_media_left" })
    const hung = await runPreviewVerification(previewEnv(), deps({ connect: () => new Promise(() => undefined) }), 200)
    expect(hung.checks).toContainEqual({ id: "database", classification: "BLOCKED", detail: "verification_timeout" })
    let ended = false
    expect(await verify({}, { connect: async () => ({ tlsVerified: false, query: async () => ({ rows: [], rowCount: 0 }), end: async () => void (ended = true) }) })).toMatchObject({ database_tls: "BLOCKED:database_tls_rejected" })
    expect(ended).toBe(true)
    const reader = createR2ExecutorReader({
      environment: "preview", credential: { ...READ, expiresAt: "2027-01-20T00:00:00Z" }, now: () => NOW, sleep: noSleep, tempRoot, runtimeEnv: {},
      retry: { maxAttempts: 2, baseDelayMs: 1, timeoutMs: 5 },
      request: (_i, init) => new Promise((_, reject) => init!.signal!.addEventListener("abort", () => reject(init!.signal!.reason))),
    })
    await expect(reader.retrieveVerified(baselineFor(mp4Fixture(64), "youtube-upload-long"))).rejects.toThrow("retry_exhausted")
  })

  it("keeps the Preview fixture transfer off Production", async () => {
    const bucket = R11_BINDINGS.production.bucket
    const o = (role: "executor-read" | "staging-write") => ({ environment: "production" as const, credential: fixtureCredential(role, bucket, "2027-01-20T00:00:00Z"), request: cloud.request, now: () => NOW, runtimeEnv: {} })
    await expect(createR2ExecutorReader(o("executor-read")).retrievePreviewFixture()).rejects.toThrow("operation_forbidden")
    await expect(createR2StagingWriter(o("staging-write")).ensurePreviewFixture(async () => mp4Fixture(64))).rejects.toThrow("operation_forbidden")
    expect(cloud.r2.calls).toHaveLength(0)
  })

  it("runs from one bounded branch and keeps staging out", () => {
    const workflow = readFileSync(path.join(repo, ".github/workflows/ev-r11-preview-verify.yml"), "utf8")
    expect(workflow.match(/^ {6}- cursor\/.*$/gm)).toEqual(["      - cursor/ev-r11-preview-verify-19ea"])
    expect(workflow).toContain("github.run_number <= 8")
    expect(workflow).toContain("github.run_attempt != 1")
    expect(workflow).not.toMatch(/continue-on-error|ev-r11-youtube-production|schedule:|pull_request/)
    expect(workflow.match(/\{\{[^}]*STAGING[^}]*\}\}/g)).toEqual(expect.arrayContaining([expect.stringContaining("!= ''")]))
    expect(workflow).not.toMatch(/secrets\.EV_R11_R2_STAGING_\w+\s*\}\}/)
    expect(readFileSync(path.join(repo, ".github/workflows/ev-r11-verify.yml"), "utf8")).toMatch(/eslint .* ops\/ev-r11 /)
  })

  it("entry points fail closed", () => {
    const run = (args: string[], env: Record<string, string> = {}) => {
      const r = spawnSync(path.join(repo, "node_modules/.bin/tsx"), args, { cwd: repo, encoding: "utf8", env: { PATH: process.env.PATH!, ...env } })
      expect(r.status).toBe(1)
      return r.stdout + r.stderr
    }
    expect(run(["ops/ev-r11/preview-verify.ts"])).toContain("host_rejected")
    const stage = (args: string[], env?: Record<string, string>) => run(["ops/ev-r11/preview-stage-fixture.ts", ...args], env)
    expect(stage(["preview", "--already-staged"])).toContain("credential_missing")
    expect(stage(["production", "--already-staged"])).toContain("usage")
    const env = { EV_R11_R2_STAGING_ACCESS_KEY_ID: WRITE.accessKeyId, EV_R11_R2_STAGING_SECRET_ACCESS_KEY: WRITE.secretAccessKey, EV_R11_R2_STAGING_EXPIRES_AT: new Date(Date.now() + 3_600_000).toISOString() }
    expect(stage(["preview", "--already-staged"], { ...env, YOUTUBE_TOKEN_JSON: "x" })).toContain("executor_credential_in_staging")
    writeFileSync(path.join(tempRoot, "dedicated-preview-long.mp4.part-01"), "x")
    expect(stage(["preview", tempRoot], env)).toContain("fixture_parts_incomplete")
  }, 30_000)
})
