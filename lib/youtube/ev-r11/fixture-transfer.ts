/**
 * Private transfer of the Preview fixture to one GitHub Actions run.
 *
 * The runner makes a one-time X25519 key pair and publishes only the public
 * half. The sender encrypts the fixture with a fresh AES-256-GCM key, places
 * the ciphertext in private Preview storage and seals the key and a short-lived
 * download link to the runner's public key. No storage credential reaches the
 * runner and no plaintext or usable link is published.
 */

import { createCipheriv, createDecipheriv, createHash, createPrivateKey, createPublicKey, diffieHellman, generateKeyPairSync, hkdfSync, randomBytes, type KeyObject } from "node:crypto"
import { execFileSync } from "node:child_process"
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { APPROVED_PREVIEW_PROJECT_REF } from "../cloud-staging/preview-isolation"
import { R11_GITHUB_REPOSITORY } from "./github-environment"
import { R11_PREVIEW_FIXTURE_BYTES, R11_PREVIEW_FIXTURE_SHA256, sha256Of } from "./integrity"

export const R11_TRANSFER_ORIGIN = `https://${APPROVED_PREVIEW_PROJECT_REF}.supabase.co`
export const R11_TRANSFER_BUCKET = "video-masters"
export const R11_TRANSFER_ARTIFACT = "ev-r11-transfer-request"
export const R11_TRANSFER_REPLY_BRANCH = "cursor/ev-r11-transfer-reply-19ea"
const VERSION = "ev-r11-transfer/v1"

export type TransferRequest = { version: string; runId: string; publicKey: string }
export type TransferReply = { version: string; runId: string; senderKey: string; iv: string; sealed: string; tag: string }
type Sealed = { url: string; key: string; iv: string; tag: string }

function need(condition: unknown, code: string): asserts condition {
  if (!condition) throw new Error(code)
}

const b64 = (b: Uint8Array) => Buffer.from(b).toString("base64")
function unb64(value: unknown, length?: number): Buffer {
  need(typeof value === "string" && value.length <= 8192 && /^[A-Za-z0-9+/]+={0,2}$/.test(value), "transfer_malformed")
  const b = Buffer.from(value, "base64")
  need(length === undefined || b.length === length, "transfer_malformed")
  return b
}
const exportPublic = (k: KeyObject) => b64(k.export({ type: "spki", format: "der" }))
function importPublic(value: unknown): KeyObject {
  let key: KeyObject
  try {
    key = createPublicKey({ key: unb64(value, 44), type: "spki", format: "der" })
  } catch {
    throw new Error("transfer_malformed")
  }
  need(key.asymmetricKeyType === "x25519", "transfer_malformed")
  return key
}

export const transferObjectPath = (runId: string) => `ev-r11-transfer/${runId}.bin`
const context = (purpose: string, r: TransferRequest) => Buffer.from(JSON.stringify([VERSION, purpose, r.runId, r.publicKey, R11_PREVIEW_FIXTURE_SHA256]))

function checkRequest(r: TransferRequest): TransferRequest {
  need(r && r.version === VERSION && typeof r.runId === "string" && /^\d{1,20}$/.test(r.runId), "transfer_malformed")
  importPublic(r.publicKey)
  return r
}

function checkLink(link: unknown, runId: string): string {
  const prefix = `${R11_TRANSFER_ORIGIN}/storage/v1/object/sign/${R11_TRANSFER_BUCKET}/${transferObjectPath(runId)}?token=`
  need(typeof link === "string" && link.startsWith(prefix) && /^[A-Za-z0-9._-]{16,2048}$/.test(link.slice(prefix.length)), "transfer_link_rejected")
  return link
}

function encrypt(key: Buffer, aad: Buffer, plain: Uint8Array) {
  const iv = randomBytes(12)
  const c = createCipheriv("aes-256-gcm", key, iv)
  c.setAAD(aad)
  const body = Buffer.concat([c.update(plain), c.final()])
  return { body, iv: b64(iv), tag: b64(c.getAuthTag()) }
}
function decrypt(key: Buffer, aad: Buffer, iv: unknown, tag: unknown, body: Uint8Array): Buffer {
  const d = createDecipheriv("aes-256-gcm", key, unb64(iv, 12), { authTagLength: 16 })
  d.setAAD(aad)
  d.setAuthTag(unb64(tag, 16))
  try {
    return Buffer.concat([d.update(body), d.final()])
  } catch {
    throw new Error("transfer_authentication_failed")
  }
}
function wrappingKey(own: KeyObject, peer: KeyObject, r: TransferRequest, senderKey: string): Buffer {
  const shared = diffieHellman({ privateKey: own, publicKey: peer })
  return Buffer.from(hkdfSync("sha256", shared, createHash("sha256").update(context("salt", r)).digest(), `${VERSION}/${senderKey}`, 32))
}

function checkFixture(bytes: Uint8Array) {
  need(bytes.byteLength === R11_PREVIEW_FIXTURE_BYTES, "byte_length_mismatch")
  need(sha256Of(bytes) === R11_PREVIEW_FIXTURE_SHA256, "sha256_mismatch")
}

/** Read the fixture from one file or from consecutively numbered parts. */
export async function loadFixture(source: string): Promise<Buffer> {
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
  need(total === R11_PREVIEW_FIXTURE_BYTES, "byte_length_mismatch")
  const bytes = Buffer.concat(await Promise.all(files.map((f) => readFile(f))))
  checkFixture(bytes)
  return bytes
}

// ---------------------------------------------------------------- Receiver

export function createTransferRequest(runId: string): { request: TransferRequest; privateKey: string } {
  const pair = generateKeyPairSync("x25519")
  return { request: checkRequest({ version: VERSION, runId, publicKey: exportPublic(pair.publicKey) }), privateKey: b64(pair.privateKey.export({ type: "pkcs8", format: "der" })) }
}

export async function openTransfer(request: TransferRequest, privateKey: string, reply: TransferReply, fetchImpl: typeof fetch): Promise<Buffer> {
  checkRequest(request)
  need(reply && reply.version === VERSION && reply.runId === request.runId, "transfer_reply_mismatch")
  const own = createPrivateKey({ key: unb64(privateKey), type: "pkcs8", format: "der" })
  need(exportPublic(createPublicKey(own)) === request.publicKey, "transfer_reply_mismatch")
  const wrap = wrappingKey(own, importPublic(reply.senderKey), request, reply.senderKey)
  const sealed = JSON.parse(decrypt(wrap, context("seal", request), reply.iv, reply.tag, unb64(reply.sealed)).toString("utf8")) as Sealed
  const link = checkLink(sealed.url, request.runId)
  let body: Buffer
  try {
    const response = await fetchImpl(link, { method: "GET", redirect: "error", credentials: "omit", headers: { "accept-encoding": "identity" }, signal: AbortSignal.timeout(300_000) })
    need(response.status === 200 && response.headers.get("content-length") === String(R11_PREVIEW_FIXTURE_BYTES), "transfer_download_failed")
    body = Buffer.from(await response.arrayBuffer())
  } catch {
    throw new Error("transfer_download_failed")
  }
  need(body.byteLength === R11_PREVIEW_FIXTURE_BYTES, "transfer_download_failed")
  const plain = decrypt(unb64(sealed.key, 32), context("media", request), sealed.iv, sealed.tag, body)
  checkFixture(plain)
  return plain
}

// ---------------------------------------------------------------- Sender

export function sealTransfer(request: TransferRequest, plain: Uint8Array) {
  checkRequest(request)
  checkFixture(plain)
  const key = randomBytes(32)
  const media = encrypt(key, context("media", request), plain)
  return {
    ciphertext: media.body,
    reply(link: string): TransferReply {
      const sender = generateKeyPairSync("x25519")
      const senderKey = exportPublic(sender.publicKey)
      const sealed: Sealed = { url: checkLink(link, request.runId), key: b64(key), iv: media.iv, tag: media.tag }
      const s = encrypt(wrappingKey(sender.privateKey, importPublic(request.publicKey), request, senderKey), context("seal", request), Buffer.from(JSON.stringify(sealed)))
      return { version: VERSION, runId: request.runId, senderKey, iv: s.iv, sealed: b64(s.body), tag: s.tag }
    },
  }
}

/** Sender-side access to the private Preview bucket. Never used on a runner. */
export function transferStore(env: Record<string, string | undefined>, fetchImpl: typeof fetch) {
  const key = env.EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY ?? ""
  need((env.EV_PREVIEW_SUPABASE_URL ?? "").replace(/\/$/, "") === R11_TRANSFER_ORIGIN && key, "transfer_store_unconfigured")
  need(!env.GITHUB_ACTIONS, "transfer_store_on_runner")
  const api = `${R11_TRANSFER_ORIGIN}/storage/v1`
  const call = async (method: string, route: string, body?: BodyInit, type = "application/json") => {
    const r = await fetchImpl(`${api}${route}`, {
      method, body, redirect: "error", signal: AbortSignal.timeout(300_000),
      headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": type, ...(type === "application/json" ? {} : { "x-upsert": "false" }) },
    }).catch(() => {
      throw new Error("transfer_store_unreachable")
    })
    need(r.status === 200, `transfer_store_http_${r.status}`)
    return r.json()
  }
  return {
    async put(runId: string, ciphertext: Buffer): Promise<string> {
      const bucket = await call("GET", `/bucket/${R11_TRANSFER_BUCKET}`)
      need(bucket?.public === false, "transfer_store_not_private")
      const object = `${R11_TRANSFER_BUCKET}/${transferObjectPath(runId)}`
      await call("POST", `/object/${object}`, ciphertext as unknown as BodyInit, "application/octet-stream")
      const signed = await call("POST", `/object/sign/${object}`, JSON.stringify({ expiresIn: 1800 }))
      return checkLink(`${api}${signed?.signedURL}`, runId)
    },
    async remove(runId: string): Promise<void> {
      await call("DELETE", `/object/${R11_TRANSFER_BUCKET}`, JSON.stringify({ prefixes: [transferObjectPath(runId)] }))
    },
  }
}

// ---------------------------------------------------------------- Channel


export const REPLY_REF = `refs/heads/${R11_TRANSFER_REPLY_BRANCH}`
const keyDir = (root: string) => path.join(root, "ev-r11-transfer-key")
export const requestDir = (root: string) => path.join(root, "ev-r11-transfer-request")

/** Runner: keep the private key in a private directory and expose only the request. */
export async function prepareReceiver(root: string, runId: string): Promise<void> {
  need(path.isAbsolute(root), "temp_root_unavailable")
  const { request, privateKey } = createTransferRequest(runId)
  await mkdir(keyDir(root), { mode: 0o700 })
  await mkdir(requestDir(root), { mode: 0o700 })
  await writeFile(path.join(keyDir(root), "key"), JSON.stringify({ request, privateKey }), { mode: 0o600, flag: "wx" })
  await writeFile(path.join(requestDir(root), "request.json"), JSON.stringify(request), { flag: "wx" })
}

export function git(cwd: string, args: string[], input?: string): string {
  try {
    return execFileSync("git", args, { cwd, input, encoding: "utf8", timeout: 60_000, stdio: ["pipe", "pipe", "ignore"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } })
  } catch {
    throw new Error("transfer_channel_failed")
  }
}

/** Runner: read the sealed reply for this run from the public reply branch. */
export function readReply(cwd: string, runId: string, remote = `https://github.com/${R11_GITHUB_REPOSITORY}.git`): TransferReply | null {
  try {
    if (!git(cwd, ["ls-remote", remote, REPLY_REF]).trim()) return null
    git(cwd, ["fetch", "--quiet", "--no-tags", "--depth=1", remote, REPLY_REF])
    const text = git(cwd, ["cat-file", "blob", `FETCH_HEAD:${runId}.json`])
    return text.length <= 16_384 ? (JSON.parse(text) as TransferReply) : null
  } catch {
    return null
  }
}

export async function receiveTransfer(o: { root: string; runId: string; waitMs: number; poll: () => TransferReply | null; request: typeof fetch; now?: () => number; sleep?: (ms: number) => Promise<void> }): Promise<Buffer> {
  const now = o.now ?? Date.now
  const sleep = o.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)))
  try {
    const { request, privateKey } = JSON.parse(await readFile(path.join(keyDir(o.root), "key"), "utf8")) as { request: TransferRequest; privateKey: string }
    need(request.runId === o.runId, "transfer_reply_mismatch")
    const until = now() + o.waitMs
    for (;;) {
      const reply = o.poll()
      if (reply) return await openTransfer(request, privateKey, reply, o.request)
      need(now() < until, "transfer_not_delivered")
      await sleep(10_000)
    }
  } finally {
    await rm(keyDir(o.root), { recursive: true, force: true })
  }
}

/** Sender: publish the sealed reply as a parentless commit on the reply branch. */
export function publishReply(cwd: string, reply: TransferReply, remote = "origin"): void {
  const blob = git(cwd, ["hash-object", "-w", "--stdin"], JSON.stringify(reply)).trim()
  const tree = git(cwd, ["mktree"], `100644 blob ${blob}\t${reply.runId}.json\n`).trim()
  const commit = git(cwd, ["-c", "user.name=ev-r11-transfer", "-c", "user.email=ev-r11-transfer@users.noreply.github.com", "commit-tree", tree, "-m", "EV-R11 sealed transfer reply"]).trim()
  git(cwd, ["push", "--quiet", "--force", remote, `${commit}:${REPLY_REF}`])
}
