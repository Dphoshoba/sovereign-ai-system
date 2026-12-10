/**
 * Meta signed_request verification for Threads deauthorize / data-deletion callbacks.
 * Spec: https://developers.facebook.com/docs/development/create-an-app/app-dashboard/data-deletion-callback
 */
import { createHmac, timingSafeEqual } from "node:crypto"

export type MetaSignedRequestPayload = {
  algorithm?: string
  expires?: number
  issued_at?: number
  user_id?: string | number
  [key: string]: unknown
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/")
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4))
  return Buffer.from(padded + pad, "base64")
}

/**
 * Parse and verify a Meta `signed_request` POST field using the Threads app secret.
 */
export function parseMetaSignedRequest(
  signedRequest: string | null | undefined,
  appSecret: string,
):
  | { ok: true; payload: MetaSignedRequestPayload; userId: string }
  | { ok: false; error: string } {
  if (!signedRequest || typeof signedRequest !== "string") {
    return { ok: false, error: "Missing signed_request." }
  }
  if (!appSecret?.trim()) {
    return { ok: false, error: "App secret is not configured." }
  }

  const parts = signedRequest.split(".")
  if (parts.length !== 2) {
    return { ok: false, error: "Malformed signed_request." }
  }

  const [encodedSig, payload] = parts
  let sig: Buffer
  let data: MetaSignedRequestPayload
  try {
    sig = base64UrlDecode(encodedSig)
    data = JSON.parse(base64UrlDecode(payload).toString("utf8")) as MetaSignedRequestPayload
  } catch {
    return { ok: false, error: "Unable to decode signed_request." }
  }

  const expected = createHmac("sha256", appSecret)
    .update(payload)
    .digest()

  if (
    sig.length !== expected.length ||
    !timingSafeEqual(sig, expected)
  ) {
    return { ok: false, error: "Invalid signed_request signature." }
  }

  if (data.algorithm && String(data.algorithm).toUpperCase() !== "HMAC-SHA256") {
    return { ok: false, error: "Unsupported signed_request algorithm." }
  }

  const userId =
    typeof data.user_id === "string" || typeof data.user_id === "number"
      ? String(data.user_id)
      : ""
  if (!userId) {
    return { ok: false, error: "signed_request missing user_id." }
  }

  return { ok: true, payload: data, userId }
}

/** Build a Meta-compliant data-deletion JSON acknowledgement. */
export function buildDataDeletionAck(input: {
  statusUrl: string
  confirmationCode: string
}): { url: string; confirmation_code: string } {
  return {
    url: input.statusUrl,
    confirmation_code: input.confirmationCode,
  }
}
