/** In-process S3-compatible R2 fixture that checks SigV4 signatures and token roles. */

import { createHash } from "node:crypto"
import type { R2Credential } from "../../lib/youtube/ev-r11/credentials"
import { R11_R2_ENDPOINT } from "../../lib/youtube/ev-r11/evidence"
import type { ApprovedMediaBaseline } from "../../lib/youtube/ev-r11/integrity"
import { signRequest } from "../../lib/youtube/ev-r11/sigv4"

export type FakeObject = { bytes: Buffer; headers: Record<string, string> }

export function mp4Fixture(size: number, fill = 7): Buffer {
  const bytes = Buffer.alloc(size, fill)
  bytes.writeUInt32BE(24, 0)
  bytes.write("ftypisom", 4, "latin1")
  return bytes
}

export function baselineFor(bytes: Buffer, kind: ApprovedMediaBaseline["kind"], articleId = "article"): ApprovedMediaBaseline {
  return {
    kind,
    articleId,
    objectKey: `youtube-masters/${articleId}/${kind === "youtube-upload-long" ? "long" : "shorts"}.mp4`,
    approvedSha256: createHash("sha256").update(bytes).digest("hex"),
    byteLength: bytes.byteLength,
    contentType: "video/mp4",
    baselineSource: "fixture/approval-record",
  }
}

export function fixtureCredential(role: R2Credential["role"], bucket: string, expiresAt: string): R2Credential {
  const tag = role === "executor-read" ? "r" : "w"
  return { role, bucket, accessKeyId: tag.repeat(32), secretAccessKey: `fixture-${tag.repeat(32)}`, expiresAt }
}

const xml = (status: number, code: string) => new Response(`<Error><Code>${code}</Code></Error>`, { status })

export class FakeR2 {
  readonly objects = new Map<string, FakeObject>()
  readonly calls: { method: string; path: string }[] = []
  readonly faults: (number | "network" | "truncate")[] = []
  readonly revoked = new Set<string>()
  readonly expired = new Set<string>()

  constructor(private readonly tokens: R2Credential[]) {}

  put(b: ApprovedMediaBaseline, bytes: Buffer, bucket: string, overrides: Record<string, string> = {}) {
    this.objects.set(`/${bucket}/${b.objectKey}`, {
      bytes,
      headers: {
        "content-type": "video/mp4",
        "x-amz-meta-sha256": b.approvedSha256,
        "x-amz-meta-object-key": b.objectKey,
        ...overrides,
      },
    })
  }

  readonly request: typeof fetch = async (input, init = {}) => {
    const url = new URL(String(input))
    const method = init.method ?? "GET"
    this.calls.push({ method, path: url.pathname })
    if (url.origin !== R11_R2_ENDPOINT) throw new Error("unexpected origin")
    if (init.redirect !== "error") throw new Error("redirects must be refused")
    const fault = this.faults.shift()
    if (fault === "network") throw new TypeError("fetch failed")
    if (typeof fault === "number") return xml(fault, "ServiceUnavailable")

    const headers = new Headers(init.headers)
    const auth = headers.get("authorization")
    if (!auth) return xml(400, "InvalidArgument")
    const match = /Credential=([^/]+)\/[^,]+, SignedHeaders=([^,]+), Signature=([a-f0-9]{64})/.exec(auth)
    const token = this.tokens.find((t) => t.accessKeyId === match?.[1])
    if (!match || !token || this.revoked.has(token.accessKeyId)) return xml(403, "InvalidAccessKeyId")
    if (this.expired.has(token.accessKeyId)) return xml(400, "ExpiredToken")
    const signed: Record<string, string> = {}
    for (const name of match[2].split(";")) {
      if (!["host", "x-amz-date", "x-amz-content-sha256", "x-amz-security-token"].includes(name)) signed[name] = headers.get(name) ?? ""
    }
    const d = headers.get("x-amz-date") ?? ""
    const now = Date.parse(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}T${d.slice(9, 11)}:${d.slice(11, 13)}:${d.slice(13, 15)}Z`)
    const payloadHash = headers.get("x-amz-content-sha256") ?? ""
    const expected = signRequest({ method, url, headers: signed, payloadHash, credentials: token, region: "auto", now })
    if (expected.authorization !== auth) return xml(403, "SignatureDoesNotMatch")
    if (!url.pathname.startsWith(`/${token.bucket}/`)) return xml(403, "AccessDenied")

    if (method === "PUT") {
      if (token.role !== "staging-write") return xml(403, "AccessDenied")
      const body = Buffer.from(init.body as Uint8Array)
      if (createHash("sha256").update(body).digest("hex") !== payloadHash) return xml(400, "XAmzContentSHA256Mismatch")
      if (headers.get("if-none-match") !== "*") return xml(400, "MissingCondition")
      if (this.objects.has(url.pathname)) return xml(412, "PreconditionFailed")
      this.objects.set(url.pathname, {
        bytes: body,
        headers: {
          "content-type": headers.get("content-type") ?? "",
          "x-amz-meta-sha256": headers.get("x-amz-meta-sha256") ?? "",
          "x-amz-meta-object-key": headers.get("x-amz-meta-object-key") ?? "",
        },
      })
      return new Response(null, { status: 200 })
    }
    const object = this.objects.get(url.pathname)
    if (!object) return xml(404, "NoSuchKey")
    const out = { "content-length": String(object.bytes.byteLength), ...object.headers }
    if (method === "HEAD") return new Response(null, { status: 200, headers: out })
    const bytes = fault === "truncate" ? object.bytes.subarray(0, object.bytes.byteLength - 1) : object.bytes
    let offset = 0
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (offset >= bytes.byteLength) return controller.close()
        const end = Math.min(bytes.byteLength, offset + 1024 * 1024)
        controller.enqueue(new Uint8Array(bytes.buffer, bytes.byteOffset + offset, end - offset))
        offset = end
      },
    })
    return new Response(stream, { status: 200, headers: out })
  }
}
