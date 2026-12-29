/** Isolated staging and private transfer. A 4 KiB object stands in for the pinned fixture. */
import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { R11_PREVIEW_BUCKET, R11_R2_ENDPOINT } from "../../lib/youtube/ev-r11/evidence"
import { createTransferRequest, git, openTransfer, prepareReceiver, publishReply, R11_TRANSFER_ORIGIN, readReply, receiveTransfer, sealTransfer, transferStore } from "../../lib/youtube/ev-r11/fixture-transfer"
import { R11_DIRECTOR_ID, type GitHubGet } from "../../lib/youtube/ev-r11/github-environment"
import { checkStagingGate, R11_PROBE_PREFIX, R11_STAGING_BRANCH, R11_STAGING_DEADLINE, R11_STAGING_ENVIRONMENT, R11_STAGING_FORBIDDEN, removeWriteProbes, runStaging, stagingCredential, stagingPreflight } from "../../lib/youtube/ev-r11/preview-staging"
import { runPreviewVerification } from "../../lib/youtube/ev-r11/preview-verify"
import { signRequest } from "../../lib/youtube/ev-r11/sigv4"
import { FakePreview, previewEnv, WRITE } from "./fake-preview"
import { FakeR2, mp4Fixture } from "./fake-r2"

vi.mock("../../lib/youtube/ev-r11/integrity", async (original) => {
  const { createHash } = await import("node:crypto")
  const media = Buffer.alloc(4096, 7)
  media.writeUInt32BE(24, 0)
  media.write("ftypisom", 4, "latin1")
  return { ...(await original<object>()), R11_PREVIEW_FIXTURE_BYTES: 4096, R11_PREVIEW_FIXTURE_SHA256: createHash("sha256").update(media).digest("hex") }
})

const repo = path.resolve(__dirname, "../..")
const NOW = Date.parse("2026-12-30T00:00:00.000Z")
const bytes = mp4Fixture(4096)
const SHA = "a".repeat(40)
const director = { id: R11_DIRECTOR_ID, login: "Dphoshoba" }
const PROBE = `${R11_PROBE_PREFIX}0123456789ab/shorts.mp4`
const link = (run = "77") => `${R11_TRANSFER_ORIGIN}/storage/v1/object/sign/video-masters/ev-r11-transfer/${run}.bin?token=fixture.token.value`
const serve = (body: Buffer): typeof fetch => async (_u, init) => {
  expect(init?.redirect).toBe("error")
  return new Response(new Uint8Array(body), { headers: { "content-length": String(body.length) } })
}

const env = (extra: Record<string, string | undefined> = {}) => ({
  GITHUB_ACTIONS: "true", GITHUB_REPOSITORY: "Dphoshoba/sovereign-ai-system", GITHUB_REF: `refs/heads/${R11_STAGING_BRANCH}`,
  GITHUB_EVENT_NAME: "workflow_dispatch", GITHUB_RUN_ATTEMPT: "1", GITHUB_RUN_NUMBER: "1", GITHUB_RUN_ID: "77", GITHUB_SHA: SHA,
  GITHUB_ACTOR: "Dphoshoba", GITHUB_ACTOR_ID: String(R11_DIRECTOR_ID), GITHUB_TRIGGERING_ACTOR: "Dphoshoba",
  EV_R11_REVIEWED_REVISION: SHA, EV_R11_FOREIGN_PRESENT: "false",
  EV_R11_R2_STAGING_ACCESS_KEY_ID: WRITE.accessKeyId, EV_R11_R2_STAGING_SECRET_ACCESS_KEY: WRITE.secretAccessKey, EV_R11_R2_STAGING_EXPIRES_AT: "2026-12-30T20:00:00Z",
  ...extra,
})

describe("EV-R11 private fixture transfer", () => {
  it("delivers exact bytes to the requesting runner only", async () => {
    const a = createTransferRequest("77")
    const sealed = sealTransfer(a.request, bytes)
    expect(sealed.ciphertext.includes(Buffer.from("ftyp"))).toBe(false)
    expect(sealTransfer(a.request, bytes).ciphertext.equals(sealed.ciphertext)).toBe(false)
    const reply = sealed.reply(link())
    expect(JSON.stringify(reply)).not.toMatch(/fixture\.token|supabase/)
    expect((await openTransfer(a.request, a.privateKey, reply, serve(sealed.ciphertext))).equals(bytes)).toBe(true)

    const b = createTransferRequest("77")
    await expect(openTransfer(b.request, b.privateKey, reply, serve(sealed.ciphertext))).rejects.toThrow("transfer_authentication_failed")
    await expect(openTransfer(a.request, b.privateKey, reply, serve(sealed.ciphertext))).rejects.toThrow("transfer_reply_mismatch")
    await expect(openTransfer(a.request, a.privateKey, { ...reply, runId: "78" }, serve(sealed.ciphertext))).rejects.toThrow("transfer_reply_mismatch")
    const tampered = Buffer.from(sealed.ciphertext)
    tampered[100] ^= 1
    await expect(openTransfer(a.request, a.privateKey, reply, serve(tampered))).rejects.toThrow("transfer_authentication_failed")
    await expect(openTransfer(a.request, a.privateKey, reply, serve(tampered.subarray(1)))).rejects.toThrow("transfer_download_failed")
  })

  it("refuses other media, other links and an unusable store", async () => {
    const { request } = createTransferRequest("77")
    expect(() => sealTransfer(request, mp4Fixture(4096, 9))).toThrow("sha256_mismatch")
    expect(() => sealTransfer({ ...request, publicKey: "AAAA" }, bytes)).toThrow("transfer_malformed")
    const sealed = sealTransfer(request, bytes)
    for (const bad of [link("78"), link().replace("emmzoeeaznhpwevqprkn", "kqptdgbttfuqkzxzbazw"), `${link()}&x=1`, link().replace("/sign/", "/public/")]) expect(() => sealed.reply(bad)).toThrow("transfer_link_rejected")
    const store = { EV_PREVIEW_SUPABASE_URL: R11_TRANSFER_ORIGIN, EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "k" }
    expect(() => transferStore({ ...store, EV_PREVIEW_SUPABASE_URL: "https://kqptdgbttfuqkzxzbazw.supabase.co" }, fetch)).toThrow("transfer_store_unconfigured")
    expect(() => transferStore({ ...store, GITHUB_ACTIONS: "true" }, fetch)).toThrow("transfer_store_on_runner")
    await expect(transferStore(store, async () => Response.json({ public: true })).put("77", bytes)).rejects.toThrow("transfer_store_not_private")
  })

  it("carries the reply over git and always removes the private key", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "transfer-test-"))
    try {
      const remote = mkdtempSync(path.join(dir, "remote-"))
      const work = mkdtempSync(path.join(dir, "work-"))
      const root = mkdtempSync(path.join(dir, "root-"))
      git(remote, ["init", "--bare", "-q"])
      git(work, ["init", "-q"])
      await prepareReceiver(root, "77")
      expect(readdirSync(path.join(root, "ev-r11-transfer-request"))).toEqual(["request.json"])
      const request = JSON.parse(readFileSync(path.join(root, "ev-r11-transfer-request/request.json"), "utf8"))
      expect(Object.keys(request).sort()).toEqual(["publicKey", "runId", "version"])
      const sealed = sealTransfer(request, bytes)
      expect(readReply(work, "77", remote)).toBeNull()
      publishReply(work, sealed.reply(link()), remote)
      expect(readReply(work, "78", remote)).toBeNull()
      const got = await receiveTransfer({ root, runId: "77", waitMs: 1000, poll: () => readReply(work, "77", remote), request: serve(sealed.ciphertext) })
      expect(got.equals(bytes)).toBe(true)
      expect(existsSync(path.join(root, "ev-r11-transfer-key"))).toBe(false)

      const late = mkdtempSync(path.join(dir, "late-"))
      await prepareReceiver(late, "77")
      let clock = 0
      await expect(receiveTransfer({ root: late, runId: "77", waitMs: 20_000, poll: () => null, request: fetch, now: () => clock, sleep: async (ms) => void (clock += ms) })).rejects.toThrow("transfer_not_delivered")
      expect(existsSync(path.join(late, "ev-r11-transfer-key"))).toBe(false)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("EV-R11 isolated staging", () => {
  let r2: FakeR2
  let tempRoot: string
  let environment: Record<string, unknown> | null
  let branches: { name: string; type: string }[]
  let approvals: unknown[]
  let probes: Map<string, Buffer>
  let deleted: string[]
  let received: number

  const github: GitHubGet = async (route) => {
    if (route.endsWith("/approvals")) return { status: 200, body: approvals }
    if (!environment) return { status: 404, body: null }
    return { status: 200, body: route.endsWith("policies") ? { total_count: branches.length, branch_policies: branches } : environment }
  }
  const request: typeof fetch = async (input, init = {}) => {
    const url = new URL(String(input))
    const method = init.method ?? "GET"
    expect(url.origin).toBe(R11_R2_ENDPOINT)
    expect(url.pathname.startsWith(`/${R11_PREVIEW_BUCKET}`)).toBe(true)
    const key = url.pathname.slice(R11_PREVIEW_BUCKET.length + 2)
    if (url.pathname !== `/${R11_PREVIEW_BUCKET}` && !key.startsWith(R11_PROBE_PREFIX)) return r2.request(input, init)
    const h = new Headers(init.headers)
    const expected = signRequest({ method, url, headers: h.has("range") ? { range: h.get("range")! } : {}, payloadHash: h.get("x-amz-content-sha256")!, credentials: WRITE, region: "auto", now: NOW })
    expect(h.get("authorization")).toBe(expected.authorization)
    if (!key) {
      expect(url.searchParams.get("prefix")).toBe(R11_PROBE_PREFIX)
      return new Response(`<ListBucketResult><Name>${R11_PREVIEW_BUCKET}</Name><IsTruncated>false</IsTruncated>${[...probes].map(([k, v]) => `<Contents><Key>${k}</Key><Size>${v.length}</Size></Contents>`).join("")}</ListBucketResult>`)
    }
    const body = probes.get(key)
    if (method === "DELETE") {
      deleted.push(key)
      probes.delete(key)
      return new Response(null, { status: 204 })
    }
    if (!body) return new Response(null, { status: 404 })
    return new Response(method === "HEAD" ? null : new Uint8Array(body), { status: method === "HEAD" ? 200 : 206, headers: { "content-length": String(body.length), "content-type": "application/octet-stream" } })
  }
  const run = (extra: Record<string, string | undefined> = {}, receive?: () => Promise<Uint8Array>) =>
    runStaging(env(extra), { request, github, tempRoot, now: () => NOW, sleep: async () => undefined, receive: receive ?? (async () => (received++, bytes)) })
  const review = (extra: object = {}) => ({ type: "required_reviewers", prevent_self_review: false, reviewers: [{ type: "User", reviewer: director }], ...extra })

  beforeEach(() => {
    r2 = new FakeR2([WRITE])
    tempRoot = mkdtempSync(path.join(tmpdir(), "staging-test-"))
    environment = { name: R11_STAGING_ENVIRONMENT, can_admins_bypass: false, protection_rules: [review(), { type: "branch_policy" }], deployment_branch_policy: { protected_branches: false, custom_branch_policies: true } }
    branches = [{ name: R11_STAGING_BRANCH, type: "branch" }]
    approvals = [{ state: "approved", user: director, environments: [{ name: R11_STAGING_ENVIRONMENT }] }]
    probes = new Map([[PROBE, Buffer.from([0])]])
    deleted = []
    received = 0
  })
  afterEach(() => {
    expect(readdirSync(tempRoot)).toEqual([])
    rmSync(tempRoot, { recursive: true, force: true })
  })

  it("stages once, reuses the object and removes the probe afterwards", async () => {
    const first = await run()
    expect(first).toMatchObject({ bucket: R11_PREVIEW_BUCKET, reused: false, byteLength: 4096, publication: "prohibited", probeCleanup: { removed: 1 } })
    expect(JSON.stringify(first)).not.toContain(WRITE.secretAccessKey)
    expect(await run()).toMatchObject({ reused: true, probeCleanup: { removed: 0 } })
    expect(received).toBe(1)
    expect(deleted).toEqual([PROBE])
  })

  it("sends the same signed HEAD as the verifier", async () => {
    const capture = (into: unknown[]): typeof fetch => async (input, init = {}) => {
      const rest = { ...init }; delete rest.signal
      into.push([input, rest])
      return new Response(null, { status: 403 })
    }
    const staged: unknown[] = []
    const verified: unknown[] = []
    await expect(runStaging(env(), { request: capture(staged), github, tempRoot, now: () => NOW, sleep: async () => undefined, receive: async () => bytes })).rejects.toThrow("credential_rejected")
    const fake = new FakePreview()
    const grab = capture(verified)
    const routed: typeof fetch = async (input, init = {}) => {
      const url = String(input)
      if (url.endsWith("/r11-preview-fixture/long.mp4")) return grab(input, init)
      if (!url.startsWith(R11_R2_ENDPOINT)) return fake.request(input, init)
      if (!new Headers(init.headers).has("authorization")) return new Response("", { status: 400 })
      return url.includes("list-type") ? new Response(`<ListBucketResult><Name>${R11_PREVIEW_BUCKET}</Name>`) : new Response(null, { status: 403 })
    }
    await runPreviewVerification(previewEnv({ EV_R11_R2_READ_ACCESS_KEY_ID: WRITE.accessKeyId, EV_R11_R2_READ_SECRET_ACCESS_KEY: WRITE.secretAccessKey }), {
      request: routed, github: fake.github, tempRoot, now: () => NOW, sleep: async () => undefined,
      loadCa: async () => "", connect: async () => { throw new Error("offline") },
    })
    expect(staged).toHaveLength(1)
    expect(staged).toEqual(verified)
  })

  it.each([
    [{ EV_R11_R2_STAGING_ACCESS_KEY_ID: WRITE.secretAccessKey }, "access_key_id_shape"],
    [{ EV_R11_R2_STAGING_ACCESS_KEY_ID: new URL(R11_R2_ENDPOINT).hostname.split(".")[0] }, "access_key_id_is_account_id"],
    [{ EV_R11_R2_STAGING_SECRET_ACCESS_KEY: `cfat_${"Ab1".repeat(16)}` }, "secret_access_key_shape"],
    [{ EV_R11_R2_STAGING_SECRET_ACCESS_KEY: `"${WRITE.secretAccessKey}"` }, "secret_access_key_shape"],
    [{ EV_R11_R2_STAGING_SECRET_ACCESS_KEY: WRITE.accessKeyId }, "secret_access_key_shape"],
  ])("refuses a non-R2 key shape before any request %#", async (extra, code) => {
    await expect(run(extra)).rejects.toThrow(code)
    expect(r2.calls).toHaveLength(0)
  })

  it.each([
    [401, "Unauthorized", "Unauthorized", "key_unknown_expired_revoked_or_ip_blocked"],
    [403, "SignatureDoesNotMatch", "SignatureDoesNotMatch", "secret_does_not_match_key"],
    [403, "AccessDenied", "AccessDenied", "token_lacks_permission"],
    [403, "Surprise", "unlisted", "unclassified"],
  ])("explains a %i %s rejection without exposing secrets", async (status, code, shown, cause) => {
    const seen: unknown[] = []
    const calls: string[] = []
    const refuse: typeof fetch = async (input, init = {}) => {
      calls.push(`${init.method} ${input}`)
      const headers = { date: new Date(NOW - 5000).toUTCString() }
      return new Response(init.method === "HEAD" ? null : `<Error><Code>${code}</Code><Message>${WRITE.accessKeyId}</Message></Error>`, { status, headers })
    }
    await expect(runStaging(env(), { request: refuse, github, tempRoot, now: () => NOW, sleep: async () => undefined, receive: async () => (received++, bytes), diagnose: (d) => seen.push(d) })).rejects.toThrow("credential_rejected")
    const only = `${R11_R2_ENDPOINT}/${R11_PREVIEW_BUCKET}/youtube-masters/r11-preview-fixture/long.mp4`
    expect(calls).toEqual([`HEAD ${only}`, `GET ${only}`])
    expect(received).toBe(0)
    expect(seen).toEqual([{ method: "HEAD", status, s3_code: shown, likely_cause: cause, clock_skew_seconds: 5 }])
  })

  it("reports a refused write and stays silent on success", async () => {
    const seen: unknown[] = []
    const deps = { github, tempRoot, now: () => NOW, sleep: async () => undefined, receive: async () => bytes, diagnose: (d: unknown) => seen.push(d) }
    const readOnly: typeof fetch = async (input, init = {}) => (init.method === "PUT" ? new Response("<Error><Code>AccessDenied</Code></Error>", { status: 403 }) : request(input, init))
    await expect(runStaging(env(), { ...deps, request: readOnly })).rejects.toThrow("credential_rejected")
    expect(seen).toEqual([{ method: "PUT", status: 403, s3_code: "AccessDenied", likely_cause: "token_lacks_permission", clock_skew_seconds: null }])
    expect(await runStaging(env(), { ...deps, request })).toMatchObject({ reused: false })
    expect(seen).toHaveLength(1)
  })

  it("keeps the probe when staging fails", async () => {
    await expect(run({}, async () => { throw new Error("transfer_not_delivered") })).rejects.toThrow("transfer_not_delivered")
    expect(deleted).toEqual([])
  })

  it.each([
    [`${R11_PROBE_PREFIX}other/shorts.mp4`, [0]],
    [`${R11_PROBE_PREFIX}ffffffffffff/long.mp4`, [0]],
    [`${R11_PROBE_PREFIX}ffffffffffff/shorts.mp4`, [0, 0]],
    [`${R11_PROBE_PREFIX}ffffffffffff/shorts.mp4`, [1]],
  ])("deletes nothing when %s is unexpected", async (key, content) => {
    probes.set(key, Buffer.from(content))
    expect(await run()).toMatchObject({ reused: false, probeCleanup: { failed: "probe_unexpected_object" } })
    expect(deleted).toEqual([])
  })

  it("refuses cleanup outside the Preview staging scope", async () => {
    await expect(removeWriteProbes({ ...WRITE, bucket: "ev-youtube-masters-prod" }, request, () => NOW)).rejects.toThrow("operation_forbidden")
  })

  it.each([
    [{ GITHUB_EVENT_NAME: "push" }, "event_rejected"],
    [{ GITHUB_REF: "refs/heads/main" }, "host_rejected"],
    [{ GITHUB_REF: "refs/heads/cursor/ev-r11-preview-verify-19ea" }, "host_rejected"],
    [{ GITHUB_RUN_ATTEMPT: "2" }, "rerun_rejected"],
    [{ GITHUB_RUN_NUMBER: "5" }, "run_budget_exhausted"],
    [{ GITHUB_ACTOR: "someone" }, "actor_rejected"],
    [{ GITHUB_TRIGGERING_ACTOR: "someone" }, "actor_rejected"],
    [{ EV_R11_REVIEWED_REVISION: "b".repeat(40) }, "revision_mismatch"],
    [{ YOUTUBE_TOKEN_JSON: "x" }, "foreign_credential_in_staging"],
    [{ EV_R11_DATABASE_URL: "x" }, "foreign_credential_in_staging"],
    [{ EV_R11_FOREIGN_PRESENT: undefined }, "foreign_presence_unchecked"],
  ])("gate refuses %o", async (extra, code) => {
    await expect(run(extra)).rejects.toThrow(code)
    expect(r2.calls).toHaveLength(0)
  })

  it("closes at the deadline and bounds the credential lifetime", () => {
    expect(checkStagingGate(env(), R11_STAGING_DEADLINE)).toBe("staging_window_closed")
    const at = (v: string) => () => stagingCredential(env({ EV_R11_R2_STAGING_EXPIRES_AT: v }), NOW)
    expect(() => stagingCredential(env({ EV_R11_R2_STAGING_SECRET_ACCESS_KEY: "" }), NOW)).toThrow("credential_missing")
    expect(at("")).toThrow("expiry_missing")
    for (const bad of ["1", "2026-12-31", "2026-12-31T00:00:00+10:30", "2026-02-31T00:00:00Z"]) expect(at(bad)).toThrow("expiry_malformed")
    expect(at("2026-12-29T00:00:00Z")).toThrow("credential_expired")
    expect(at("2026-12-30T00:10:00Z")).toThrow("expiry_too_near")
    expect(at("2027-03-01T00:00:00Z")).toThrow("expiry_too_distant")
  })

  it("fails closed on a missing or misconfigured environment", async () => {
    const good = environment!
    const check = () => stagingPreflight(env(), github, NOW)
    await check()
    environment = null
    await expect(check()).rejects.toThrow("environment_missing")
    await expect(stagingPreflight(env(), async () => ({ status: 403, body: null }), NOW)).rejects.toThrow("environment_unreadable")
    environment = { ...good, deployment_branch_policy: null }
    await expect(check()).rejects.toThrow("environment_branch_policy_missing")
    environment = { ...good, protection_rules: [] }
    await expect(check()).rejects.toThrow("environment_reviewer_mismatch")
    environment = { ...good, protection_rules: [review({ reviewers: [{ type: "User", reviewer: { id: 1, login: "other" } }] })] }
    await expect(check()).rejects.toThrow("environment_reviewer_mismatch")
    environment = { ...good, protection_rules: [review({ prevent_self_review: true })] }
    await expect(check()).rejects.toThrow("environment_self_review_blocked")
    environment = { ...good, can_admins_bypass: true }
    await expect(check()).rejects.toThrow("environment_admin_bypass_enabled")
    environment = good
    for (const bad of [[{ name: "cursor/*", type: "branch" }], [{ name: R11_STAGING_BRANCH, type: "tag" }], [{ name: R11_STAGING_BRANCH, type: "branch" }, { name: "main", type: "branch" }]]) {
      branches = bad
      await expect(check()).rejects.toThrow("environment_branch_policy_mismatch")
    }
    branches = [{ name: R11_STAGING_BRANCH, type: "branch" }]
    for (const bad of [[], [{ state: "rejected", user: director, environments: [{ name: R11_STAGING_ENVIRONMENT }] }], [{ state: "approved", user: director, environments: [{ name: "other" }] }]]) {
      approvals = bad
      await expect(run()).rejects.toThrow("approval_missing")
    }
    expect(r2.calls).toHaveLength(0)
  })

  it("is manual, isolated and publishes only the public key", () => {
    const w = readFileSync(path.join(repo, ".github/workflows/ev-r11-preview-staging.yml"), "utf8")
    expect(w.match(/^ {2}[a-z_]+:/gm)?.slice(0, 2)).toEqual(["  workflow_dispatch:", "  contents:"])
    expect(w).not.toMatch(/^\s*(push|pull_request|pull_request_target|schedule|workflow_run|repository_dispatch):/m)
    expect(w).not.toMatch(/: write|continue-on-error|ev-r11-youtube-(preview|production)|ev-youtube-masters-prod|actions\/cache/)
    expect(w.match(/environment: .*/g)).toEqual([`environment: ${R11_STAGING_ENVIRONMENT}`])
    expect(w.indexOf("preview-staging.ts preflight")).toBeLessThan(w.indexOf("environment:"))
    expect(w).toContain("needs: preflight")
    expect(w.match(/\$\{\{ (secrets|vars)\.\w+ \}\}/g)).toEqual(["${{ secrets.EV_R11_R2_STAGING_ACCESS_KEY_ID }}", "${{ secrets.EV_R11_R2_STAGING_SECRET_ACCESS_KEY }}", "${{ vars.EV_R11_R2_STAGING_EXPIRES_AT }}"])
    for (const name of R11_STAGING_FORBIDDEN) expect(w).toContain(`secrets.${name} != ''`)
    expect(w.match(/path: .*/g)).toEqual(["path: ${{ runner.temp }}/ev-r11-transfer-request/request.json"])
    const r = spawnSync(path.join(repo, "node_modules/.bin/tsx"), ["ops/ev-r11/preview-staging.ts", "stage"], { cwd: repo, encoding: "utf8", env: { PATH: process.env.PATH! } })
    expect(r.status).toBe(1)
    expect(r.stderr).toContain("host_rejected")
  }, 30_000)
})
