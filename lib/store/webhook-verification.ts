import crypto from "node:crypto"

/**
 * M11-04 storefront prototype — webhook signature verification.
 *
 * Implements the Stripe `v1` scheme directly with node:crypto so the
 * prototype needs no provider keys and no new dependency:
 *   header: `t=<unix seconds>,v1=<hex HMAC-SHA256(secret, `${t}.${rawBody}`)>`
 * Verification is constant-time and rejects timestamps outside a tolerance
 * window (replay protection). When real Stripe is authorised, swap this seam
 * for `stripe.webhooks.constructEvent` — identical scheme, identical tests.
 * ponytail: hand-rolled verifier mirrors Stripe's documented scheme; adopt
 * the SDK (constructEvent) the moment live keys exist.
 */

export const DEFAULT_TOLERANCE_SECONDS = 300

/** Prototype webhook secret (test only — never a live provider key). */
export function storeWebhookSecret(): string {
  const secret = process.env.STORE_WEBHOOK_SECRET
  if (!secret) {
    throw new Error(
      "STORE_WEBHOOK_SECRET is not set — the storefront prototype runs only in an isolated local environment",
    )
  }
  return secret
}

export function signWebhookPayload(
  rawBody: string,
  secret: string,
  timestamp: number = Math.floor(Date.now() / 1000),
): string {
  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex")
  return `t=${timestamp},v1=${signature}`
}

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: "missing-header" | "malformed-header" | "bad-signature" | "stale-timestamp" }

export function verifyWebhookSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
  toleranceSeconds: number = DEFAULT_TOLERANCE_SECONDS,
): VerifyResult {
  if (!header) return { ok: false, reason: "missing-header" }

  let timestamp: number | null = null
  const signatures: string[] = []
  for (const part of header.split(",")) {
    const [key, value] = part.split("=", 2)
    if (key === "t" && value) {
      const parsed = Number(value)
      if (Number.isFinite(parsed)) timestamp = parsed
    } else if (key === "v1" && value) {
      signatures.push(value)
    }
  }
  if (timestamp === null || signatures.length === 0) {
    return { ok: false, reason: "malformed-header" }
  }
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return { ok: false, reason: "stale-timestamp" }
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest()
  for (const candidate of signatures) {
    const provided = Buffer.from(candidate, "hex")
    if (provided.length === expected.length && crypto.timingSafeEqual(provided, expected)) {
      return { ok: true }
    }
  }
  return { ok: false, reason: "bad-signature" }
}
