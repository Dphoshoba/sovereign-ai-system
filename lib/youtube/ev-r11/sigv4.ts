/** AWS Signature Version 4 for the S3-compatible R2 API. */

import { createHash, createHmac } from "node:crypto"

export type SigV4Credentials = {
  accessKeyId: string
  secretAccessKey: string
  sessionToken?: string
}

const sha256 = (value: string | Uint8Array) => createHash("sha256").update(value).digest("hex")
const hmac = (key: string | Buffer, value: string) => createHmac("sha256", key).update(value).digest()

export const EMPTY_SHA256 = sha256("")

export function uriEncode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
}

function canonicalQuery(params: URLSearchParams): string {
  return [...params.entries()]
    .map(([k, v]) => [uriEncode(k), uriEncode(v)] as const)
    .sort(([a, x], [b, y]) => (a === b ? (x < y ? -1 : x > y ? 1 : 0) : a < b ? -1 : 1))
    .map(([k, v]) => `${k}=${v}`)
    .join("&")
}

function stamps(now: number) {
  const amzDate = new Date(now).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
  return { amzDate, day: amzDate.slice(0, 8) }
}

function signature(secret: string, day: string, region: string, toSign: string): string {
  const key = hmac(hmac(hmac(hmac(`AWS4${secret}`, day), region), "s3"), "aws4_request")
  return createHmac("sha256", key).update(toSign).digest("hex")
}

function canonicalRequest(method: string, url: URL, headers: Record<string, string>, payloadHash: string) {
  const names = Object.keys(headers).sort()
  const signedHeaders = names.join(";")
  const request = [
    method,
    url.pathname,
    canonicalQuery(url.searchParams),
    names.map((n) => `${n}:${headers[n].trim().replace(/\s+/g, " ")}\n`).join(""),
    signedHeaders,
    payloadHash,
  ].join("\n")
  return { request, signedHeaders }
}

export function signRequest(input: {
  method: string
  url: URL
  headers?: Record<string, string>
  payloadHash: string
  credentials: SigV4Credentials
  region: string
  now: number
}): Record<string, string> {
  const { amzDate, day } = stamps(input.now)
  const headers: Record<string, string> = {}
  for (const [k, v] of Object.entries(input.headers ?? {})) headers[k.toLowerCase()] = v
  headers["x-amz-content-sha256"] = input.payloadHash
  headers["x-amz-date"] = amzDate
  if (input.credentials.sessionToken) headers["x-amz-security-token"] = input.credentials.sessionToken
  const { request, signedHeaders } = canonicalRequest(
    input.method,
    input.url,
    { ...headers, host: input.url.host },
    input.payloadHash,
  )
  const scope = `${day}/${input.region}/s3/aws4_request`
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(request)].join("\n")
  const sig = signature(input.credentials.secretAccessKey, day, input.region, toSign)
  headers.authorization = `AWS4-HMAC-SHA256 Credential=${input.credentials.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${sig}`
  return headers
}

export function presignUrl(input: {
  method: string
  url: URL
  headers: Record<string, string>
  credentials: SigV4Credentials
  region: string
  now: number
  expiresSeconds: number
}): string {
  const { amzDate, day } = stamps(input.now)
  const url = new URL(input.url.href)
  const headers: Record<string, string> = { host: url.host }
  for (const [k, v] of Object.entries(input.headers)) headers[k.toLowerCase()] = v
  const scope = `${day}/${input.region}/s3/aws4_request`
  const signedHeaders = Object.keys(headers).sort().join(";")
  url.searchParams.set("X-Amz-Algorithm", "AWS4-HMAC-SHA256")
  url.searchParams.set("X-Amz-Credential", `${input.credentials.accessKeyId}/${scope}`)
  url.searchParams.set("X-Amz-Date", amzDate)
  url.searchParams.set("X-Amz-Expires", String(input.expiresSeconds))
  url.searchParams.set("X-Amz-SignedHeaders", signedHeaders)
  if (input.credentials.sessionToken) url.searchParams.set("X-Amz-Security-Token", input.credentials.sessionToken)
  const { request } = canonicalRequest(input.method, url, headers, "UNSIGNED-PAYLOAD")
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(request)].join("\n")
  const sig = signature(input.credentials.secretAccessKey, day, input.region, toSign)
  return `${url.origin}${url.pathname}?${canonicalQuery(url.searchParams)}&X-Amz-Signature=${sig}`
}
